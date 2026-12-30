import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import sitemap from "../src/app/sitemap.ts";
import { serveOneChargeWorksheetPdf } from "../src/lib/worksheet-download.ts";
import { getCommercialRouteMetadata } from "../src/data/commercial-telemetry.ts";
import {
  buildPostHogInitConfig,
  clearSiteContext,
  initSitePostHog,
  isPostHogOnlyEvent,
  sanitizePostHogEventBeforeSend,
  setSiteContext,
  trackSiteEvent,
} from "../src/lib/posthog.ts";
import { handleSamePageAnchorClick } from "../src/lib/site-telemetry.ts";
import {
  buildWorksheetActivationProps,
  buildWorksheetResponseProps,
  classifyWorksheetSource,
  ONE_CHARGE_WORKSHEET,
} from "../src/lib/worksheet-telemetry.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function readRepoFile(relPath) {
  return readFileSync(path.join(ROOT, relPath), "utf8");
}

test("Worksheet r2 blank PDF and preview PNG assets preserve exact bytes and SHA-256 and are traced for deployment", () => {
  const assetPath = path.join(
    ROOT,
    "src/assets/worksheets/Catena_One_Charge_Worksheet.pdf",
  );
  const pngPath = path.join(
    ROOT,
    "src/assets/worksheets/Catena_One_Charge_Worksheet_r2.png",
  );
  assert.equal(existsSync(assetPath), true, "Blank r2 PDF asset must exist in repo");
  assert.equal(existsSync(pngPath), true, "Blank r2 PNG preview must exist in repo");

  const buf = readFileSync(assetPath);
  assert.equal(
    buf.byteLength,
    ONE_CHARGE_WORKSHEET.byteLength,
    "Blank r2 PDF byte length must match verified 170,605 bytes",
  );
  assert.equal(ONE_CHARGE_WORKSHEET.byteLength, 170605);
  assert.equal(ONE_CHARGE_WORKSHEET.version, "r2");
  assert.equal(
    buf.subarray(0, 5).toString("ascii"),
    "%PDF-",
    "Asset must be a valid PDF binary",
  );

  const sha256 = createHash("sha256").update(buf).digest("hex").toUpperCase();
  assert.equal(
    sha256,
    ONE_CHARGE_WORKSHEET.sha256,
    "Blank r2 PDF SHA-256 must match authorized brief checksum exactly",
  );
  assert.equal(
    sha256,
    "D9A0AAA2B750CFA86F38D7436FDEFAD743A64AF2CCBE1B7208C56F907DA71612",
  );

  const nextConfigSrc = readRepoFile("next.config.ts");
  assert.ok(
    nextConfigSrc.includes("outputFileTracingIncludes") &&
      nextConfigSrc.includes("/tools/one-charge-worksheet/download") &&
      nextConfigSrc.includes("Catena_One_Charge_Worksheet.pdf"),
    "next.config.ts must trace the blank PDF for the download route handler",
  );
});

test("Worksheet r1 download route serves exact PDF bytes for both attachment and mobile inline fallback with safe headers", async () => {
  const routeSrc = readRepoFile("src/app/tools/one-charge-worksheet/download/route.ts");
  assert.ok(routeSrc.includes("serveOneChargeWorksheetPdf"));

  const attachmentRes = await serveOneChargeWorksheetPdf(
    new Request("https://preview.example/tools/one-charge-worksheet/download"),
    { deploymentEnvironment: "preview" },
  );
  assert.equal(attachmentRes.status, 200);
  assert.equal(attachmentRes.headers.get("content-type"), "application/pdf");
  assert.equal(
    attachmentRes.headers.get("content-length"),
    String(ONE_CHARGE_WORKSHEET.byteLength),
  );
  assert.equal(
    attachmentRes.headers.get("content-disposition"),
    'attachment; filename="Catena_One_Charge_Worksheet.pdf"',
  );
  assert.equal(attachmentRes.headers.get("x-content-type-options"), "nosniff");
  assert.equal(
    attachmentRes.headers.get("x-robots-tag"),
    "noindex, nofollow",
  );
  assert.equal(
    attachmentRes.headers.get("cache-control"),
    "private, no-store, max-age=0",
  );

  const returnedBytes = Buffer.from(await attachmentRes.arrayBuffer());
  assert.equal(returnedBytes.byteLength, ONE_CHARGE_WORKSHEET.byteLength);
  const returnedSha = createHash("sha256")
    .update(returnedBytes)
    .digest("hex")
    .toUpperCase();
  assert.equal(returnedSha, ONE_CHARGE_WORKSHEET.sha256);

  const inlineRes = await serveOneChargeWorksheetPdf(
    new Request(
      "https://preview.example/tools/one-charge-worksheet/download?view=inline",
    ),
    { deploymentEnvironment: "preview" },
  );
  assert.equal(inlineRes.status, 200);
  assert.equal(
    inlineRes.headers.get("content-disposition"),
    'inline; filename="Catena_One_Charge_Worksheet.pdf"',
  );

  const headRes = await serveOneChargeWorksheetPdf(
    new Request("https://preview.example/tools/one-charge-worksheet/download"),
    { headOnly: true, deploymentEnvironment: "preview" },
  );
  assert.equal(headRes.status, 200);
  assert.equal(headRes.headers.get("content-type"), "application/pdf");
  assert.equal(
    headRes.headers.get("content-length"),
    String(ONE_CHARGE_WORKSHEET.byteLength),
  );
});

test("Worksheet r1 telemetry classifies sources into bounded enums without raw referrers and keeps events PostHog-only", () => {
  assert.deepEqual(
    classifyWorksheetSource({
      search: "?utm_medium=editorial&utm_campaign=pi-check",
      referrer: "",
    }),
    {
      traffic_source_class: "editorial_referral",
      source_channel: "known_editorial",
    },
  );

  const editorialRef = classifyWorksheetSource({
    search: "",
    referrer: "https://www.attorneyatwork.com/private-draft?client=JaneDoe",
    currentHost: "www.catenaos.com",
  });
  assert.deepEqual(editorialRef, {
    traffic_source_class: "editorial_referral",
    source_channel: "known_editorial",
  });
  assert.equal(
    JSON.stringify(editorialRef).includes("attorneyatwork") ||
      JSON.stringify(editorialRef).includes("JaneDoe"),
    false,
    "Bounded classification must never echo raw referrer URLs or query values",
  );

  assert.deepEqual(
    classifyWorksheetSource({
      referrer: "https://www.catenaos.com/guides/personal-injury-demand-letter-checklist",
      currentHost: "www.catenaos.com",
    }),
    {
      traffic_source_class: "internal_catena",
      source_channel: "catena_site",
    },
  );

  assert.deepEqual(
    classifyWorksheetSource({
      referrer: "https://www.google.com/search?q=one+charge+two+documents",
      currentHost: "www.catenaos.com",
    }),
    {
      traffic_source_class: "organic_search",
      source_channel: "search",
    },
  );

  const unknownExternal = classifyWorksheetSource({
    referrer: "https://intranet.lawfirm.example/matter/2048-john-smith",
    currentHost: "www.catenaos.com",
  });
  assert.deepEqual(unknownExternal, {
    traffic_source_class: "other_referral",
    source_channel: "external_other",
  });
  assert.equal(
    JSON.stringify(unknownExternal).includes("lawfirm") ||
      JSON.stringify(unknownExternal).includes("john-smith"),
    false,
  );

  assert.deepEqual(classifyWorksheetSource({ search: "", referrer: "" }), {
    traffic_source_class: "direct_or_unknown",
    source_channel: "direct_or_unknown",
  });

  // PostHog-only guard
  assert.equal(isPostHogOnlyEvent("site_worksheet_download_clicked"), true);
  assert.equal(isPostHogOnlyEvent("site_worksheet_download_succeeded"), true);
  assert.equal(isPostHogOnlyEvent("site_worksheet_download_failed"), true);

  // Payloads distinguish activation vs verified HTTP response without inferring disk save
  const activation = buildWorksheetActivationProps({
    worksheetId: ONE_CHARGE_WORKSHEET.id,
    worksheetVersion: ONE_CHARGE_WORKSHEET.version,
    filename: ONE_CHARGE_WORKSHEET.filename,
    ctaLocation: "hero_primary",
    deliveryMode: "download",
    inputModality: "keyboard",
    source: editorialRef,
  });
  assert.equal(activation.worksheet_id, "one-charge-two-documents");
  assert.equal(activation.worksheet_version, "r2");
  assert.equal(activation.save_inferred, false);
  assert.equal("response_verified" in activation, false);

  const responsePayload = buildWorksheetResponseProps({
    worksheetId: ONE_CHARGE_WORKSHEET.id,
    worksheetVersion: ONE_CHARGE_WORKSHEET.version,
    filename: ONE_CHARGE_WORKSHEET.filename,
    ctaLocation: "hero_primary",
    deliveryMode: "download",
    httpStatus: 200,
    contentType: "application/pdf",
    byteLength: ONE_CHARGE_WORKSHEET.byteLength,
    source: editorialRef,
  });
  assert.equal(responsePayload.response_verified, true);
  assert.equal(responsePayload.save_inferred, false);
  assert.equal(responsePayload.byte_length, 170605);
});

test("handleSamePageAnchorClick skips worksheet download links cleanly", () => {
  const originalWindow = globalThis.window;
  const originalDocument = globalThis.document;
  try {
    globalThis.window = {
      location: {
        href: "https://preview.example/tools/one-charge-worksheet",
        origin: "https://preview.example",
        pathname: "/tools/one-charge-worksheet",
        search: "",
        hash: "",
      },
    };
    globalThis.document = {};

    let defaultPrevented = false;
    const downloadAnchor = {
      href: "https://preview.example/tools/one-charge-worksheet/download",
      target: "",
      hasAttribute: (name) => name === "download",
      getAttribute: (name) =>
        name === "href" ? "/tools/one-charge-worksheet/download" : null,
      closest: (sel) => (sel === "a[href]" ? downloadAnchor : null),
    };

    const handled = handleSamePageAnchorClick({
      defaultPrevented: false,
      button: 0,
      metaKey: false,
      ctrlKey: false,
      shiftKey: false,
      altKey: false,
      target: downloadAnchor,
      preventDefault: () => {
        defaultPrevented = true;
      },
    });

    assert.equal(handled, false);
    assert.equal(defaultPrevented, false);
  } finally {
    globalThis.window = originalWindow;
    globalThis.document = originalDocument;
  }
});

test("Worksheet r1 page enforces ungated blank template, zero web inputs, zero worked examples, and zero public nav/sitemap exposure", () => {
  const pageSrc = readRepoFile("src/app/tools/one-charge-worksheet/page.tsx");
  const actionsSrc = readRepoFile("src/components/WorksheetDownloadActions.tsx");
  const cssSrc = readRepoFile("src/app/tools/one-charge-worksheet/worksheet.css");
  const siteSrc = readRepoFile("src/components/Site.tsx");
  const llmsSrc = readRepoFile("public/llms.txt");

  // No web inputs, forms, or email gates
  assert.equal(
    /<(input|textarea|select|form)\b/i.test(`${pageSrc}\n${actionsSrc}`),
    false,
    "Worksheet page must contain zero web inputs or forms",
  );
  assert.equal(
    /OneDrive|Founding Cohart|worked|Matter #2048|Briarwood|Alder Creek|\$2,420|\$13,060|\$9,640/i.test(
      `${pageSrc}\n${actionsSrc}`,
    ),
    false,
    "Worksheet page must not include worked example content, private paths, or simulated case figures",
  );
  assert.equal(
    `${pageSrc}\n${actionsSrc}\n${cssSrc}`.includes("\u2014"),
    false,
    "Worksheet files must not contain em-dashes",
  );

  // Required r2 copy, real sheet preview, site-matched navy/indigo (no teal, no fake form, no web-input jargon)
  assert.ok(pageSrc.includes("One charge, two documents"));
  assert.ok(pageSrc.includes("Does the second bill add a charge or repeat one?"));
  assert.ok(pageSrc.includes("Catena_One_Charge_Worksheet_r2.png"));
  assert.ok(pageSrc.includes("Use internal references only and omit client identifiers"));
  assert.ok(pageSrc.includes("approved system"));
  assert.ok(pageSrc.includes("buildPageMetadata("));
  assert.ok(actionsSrc.includes("Open PDF in browser tab"));
  assert.equal(
    /web inputs|upload fields/i.test(pageSrc),
    false,
    "Worksheet r2 page must avoid technical language about web inputs",
  );
  assert.equal(
    /--ws-teal|#0f6b63|#0b514b|#e9f4f2/i.test(cssSrc),
    false,
    "Worksheet r2 CSS must drop the r1 teal palette in favor of navy ink and restrained indigo",
  );

  // Telemetry registry alignment
  const meta = getCommercialRouteMetadata("tool-one-charge-worksheet");
  assert.ok(meta);
  assert.equal(meta.canonicalPath, "/tools/one-charge-worksheet");
  assert.equal(meta.surface, "tool");
  for (const sec of meta.sections) {
    assert.ok(pageSrc.includes(`data-site-section="${sec.id}"`));
  }

  // Protected preview hold: must NOT appear in public nav, sitemap, or llms.txt yet
  assert.equal(siteSrc.includes("/tools/one-charge-worksheet"), false);
  assert.equal(llmsSrc.includes("/tools/one-charge-worksheet"), false);
  const sitemapUrls = sitemap().map((e) => e.url);
  assert.equal(
    sitemapUrls.includes("https://www.catenaos.com/tools/one-charge-worksheet"),
    false,
    "Protected preview route must stay out of sitemap.xml until approved for publication",
  );
  assert.equal(sitemapUrls.length, 14, "Live 14-URL sitemap must stay unchanged");
});

test("Worksheet r1 excludes saved/fresh attribution and SDK-added referrer/query/campaign/recipient fields from final PostHog SDK payloads while preserving other routes", () => {
  const originalWindow = globalThis.window;
  const originalDocument = globalThis.document;
  const originalSessionStorage = globalThis.sessionStorage;

  try {
    const storageMap = new Map([
      [
        "catena_attribution_v1",
        JSON.stringify({
          r: "saved-recipient-firm",
          ref: "saved-ref-2048",
          qr_batch: "batch-q1",
          qr_firm: "MercerThorne",
          utm_source: "saved_campaign_src",
          utm_medium: "saved_medium",
          utm_campaign: "saved_camp",
          utm_content: "saved_content",
        }),
      ],
    ]);

    globalThis.sessionStorage = {
      getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
      setItem: (k, v) => storageMap.set(k, String(v)),
      removeItem: (k) => storageMap.delete(k),
      clear: () => storageMap.clear(),
    };
    globalThis.window = {
      location: {
        hostname: "localhost",
        pathname: "/tools/one-charge-worksheet",
        search:
          "?utm_medium=editorial&utm_source=attorney_at_work&utm_campaign=secret-camp-99&utm_content=inline-cta&ref=matter-404&r=client-abc&gclid=gclid-secret-99",
        href: "http://localhost:3000/tools/one-charge-worksheet?utm_medium=editorial&utm_source=attorney_at_work&utm_campaign=secret-camp-99&utm_content=inline-cta&ref=matter-404&r=client-abc&gclid=gclid-secret-99",
      },
      __catenaTelemetry: [],
    };
    globalThis.document = {
      body: { dataset: {} },
      referrer: "https://www.attorneyatwork.com/articles/billing-gap?client=JaneDoe&matter=404",
    };

    const source = classifyWorksheetSource({
      search: globalThis.window.location.search,
      referrer: globalThis.document.referrer,
      currentHost: globalThis.window.location.hostname,
    });

    setSiteContext({
      site_view_id: "ws-view-1",
      page_version: "v1",
      worksheet_id: ONE_CHARGE_WORKSHEET.id,
      worksheet_version: ONE_CHARGE_WORKSHEET.version,
      traffic_source_class: source.traffic_source_class,
      source_channel: source.source_channel,
    });
    initSitePostHog(
      ONE_CHARGE_WORKSHEET.routeTag,
      {
        worksheet_id: ONE_CHARGE_WORKSHEET.id,
        worksheet_version: ONE_CHARGE_WORKSHEET.version,
        traffic_source_class: source.traffic_source_class,
        source_channel: source.source_channel,
      },
      { preserveSiteContext: true },
    );

    trackSiteEvent(
      "site_worksheet_download_clicked",
      buildWorksheetActivationProps({
        worksheetId: ONE_CHARGE_WORKSHEET.id,
        worksheetVersion: ONE_CHARGE_WORKSHEET.version,
        filename: ONE_CHARGE_WORKSHEET.filename,
        ctaLocation: "hero_primary",
        deliveryMode: "download",
        inputModality: "keyboard",
        source,
      }),
    );

    trackSiteEvent(
      "site_worksheet_download_succeeded",
      buildWorksheetResponseProps({
        worksheetId: ONE_CHARGE_WORKSHEET.id,
        worksheetVersion: ONE_CHARGE_WORKSHEET.version,
        filename: ONE_CHARGE_WORKSHEET.filename,
        ctaLocation: "hero_primary",
        deliveryMode: "download",
        httpStatus: 200,
        contentType: "application/pdf",
        byteLength: ONE_CHARGE_WORKSHEET.byteLength,
        source,
      }),
    );

    const emitted = globalThis.window.__catenaTelemetry;
    assert.equal(emitted.length, 3);

    const initConfig = buildPostHogInitConfig("https://us.posthog.com");
    assert.equal(typeof initConfig.before_send, "function");

    const forbiddenSnippets = [
      "saved-recipient-firm",
      "saved-ref-2048",
      "batch-q1",
      "MercerThorne",
      "saved_campaign_src",
      "saved_medium",
      "saved_camp",
      "saved_content",
      "attorney_at_work",
      "attorneyatwork",
      "secret-camp-99",
      "inline-cta",
      "matter-404",
      "client-abc",
      "gclid-secret-99",
      "JaneDoe",
      "billing-gap",
    ];

    // Simulate posthog-js enriching each worksheet event with SDK-added super properties,
    // raw $referrer, $current_url with query params, $set_once, and prior identified recipient.
    for (const ev of emitted) {
      const sdkEnriched = {
        event: ev.event,
        $set: { recipient_tag: "saved-recipient-firm" },
        $set_once: {
          $initial_referrer: "https://www.attorneyatwork.com/articles/billing-gap?client=JaneDoe&matter=404",
          $initial_referring_domain: "www.attorneyatwork.com",
          $initial_utm_source: "attorney_at_work",
          $initial_current_url: "https://www.catenaos.com/tools/one-charge-worksheet?utm_medium=editorial&ref=matter-404",
        },
        properties: {
          ...ev,
          distinct_id: "recipient:saved-recipient-firm",
          $user_id: "recipient:saved-recipient-firm",
          $is_identified: true,
          $session_entry_url: "https://www.catenaos.com/demo/catenamonday?r=saved-recipient-firm",
          $session_entry_referrer: "https://www.attorneyatwork.com/articles/billing-gap?client=JaneDoe&matter=404",
          $session_entry_referring_domain: "www.attorneyatwork.com",
          gclsrc: "aw.ds",
          oppref: "secret-oppref",
          bfcid: "secret-bfcid",
          recipient_tag: "saved-recipient-firm",
          r: "saved-recipient-firm",
          ref: "saved-ref-2048",
          qr_batch: "batch-q1",
          qr_firm: "MercerThorne",
          utm_source: "attorney_at_work",
          utm_medium: "editorial",
          utm_campaign: "secret-camp-99",
          gclid: "gclid-secret-99",
          $referrer: "https://www.attorneyatwork.com/articles/billing-gap?client=JaneDoe&matter=404",
          $referring_domain: "www.attorneyatwork.com",
          $initial_referrer: "https://www.attorneyatwork.com/articles/billing-gap?client=JaneDoe&matter=404",
          $initial_referring_domain: "www.attorneyatwork.com",
          $current_url: "https://www.catenaos.com/tools/one-charge-worksheet?utm_medium=editorial&utm_source=attorney_at_work&ref=matter-404&r=client-abc",
          $pathname: "/tools/one-charge-worksheet",
          $set_once: {
            $initial_referrer: "https://www.attorneyatwork.com/articles/billing-gap?client=JaneDoe&matter=404",
            $initial_utm_source: "attorney_at_work",
          },
        },
      };

      const finalSdkPayload = initConfig.before_send(sdkEnriched);
      assert.ok(finalSdkPayload);
      const serialized = JSON.stringify(finalSdkPayload);
      for (const snippet of forbiddenSnippets) {
        assert.equal(
          serialized.includes(snippet),
          false,
          `Final SDK payload for ${ev.event} leaked forbidden value: ${snippet}`,
        );
      }

      // Bounded fields & clean URL path remain intact
      assert.equal(finalSdkPayload.properties.worksheet_id, "one-charge-two-documents");
      assert.equal(finalSdkPayload.properties.worksheet_version, "r2");
      assert.equal(finalSdkPayload.properties.traffic_source_class, "editorial_referral");
      assert.equal(finalSdkPayload.properties.source_channel, "known_editorial");
      assert.equal(
        finalSdkPayload.properties.$current_url,
        "https://www.catenaos.com/tools/one-charge-worksheet",
      );
      assert.equal(finalSdkPayload.properties.distinct_id, "worksheet:ws-view-1");
      assert.equal("$set" in finalSdkPayload, false);
      assert.equal("$set_once" in finalSdkPayload, false);
      assert.equal("$set_once" in finalSdkPayload.properties, false);
    }

    // Prior saved sessionStorage attribution must remain untouched for subsequent non-worksheet routes
    const savedAfterWorksheet = JSON.parse(storageMap.get("catena_attribution_v1"));
    assert.equal(savedAfterWorksheet.r, "saved-recipient-firm");
    assert.equal(savedAfterWorksheet.utm_source, "saved_campaign_src");

    // Non-worksheet route event must pass through before_send completely unchanged
    clearSiteContext("ws-view-1");
    const commercialSdkEvent = {
      event: "page_viewed",
      properties: {
        route: "records-to-demand",
        path: "/records-to-demand",
        r: "saved-recipient-firm",
        qr_batch: "batch-q1",
        utm_source: "saved_campaign_src",
        $referrer: "https://www.google.com/search?q=catena",
        $current_url: "https://www.catenaos.com/records-to-demand?r=saved-recipient-firm",
      },
    };
    const unchanged = sanitizePostHogEventBeforeSend(commercialSdkEvent);
    assert.deepEqual(unchanged, commercialSdkEvent);
  } finally {
    clearSiteContext();
    globalThis.window = originalWindow;
    globalThis.document = originalDocument;
    globalThis.sessionStorage = originalSessionStorage;
  }
});
