export const ONE_CHARGE_WORKSHEET = {
  id: "one-charge-two-documents",
  version: "r2",
  routeTag: "tool-one-charge-worksheet",
  path: "/tools/one-charge-worksheet",
  downloadPath: "/tools/one-charge-worksheet/download",
  inlineViewPath: "/tools/one-charge-worksheet/download?view=inline",
  filename: "Catena_One_Charge_Worksheet.pdf",
  sha256: "D9A0AAA2B750CFA86F38D7436FDEFAD743A64AF2CCBE1B7208C56F907DA71612",
  byteLength: 170605,
  sizeLabel: "167 KB",
  pageCount: 1,
  fieldCount: 17,
} as const;

export type WorksheetTrafficSourceClass =
  | "editorial_referral"
  | "internal_catena"
  | "organic_search"
  | "other_referral"
  | "direct_or_unknown";

export type WorksheetSourceChannel =
  | "known_editorial"
  | "catena_site"
  | "search"
  | "external_other"
  | "direct_or_unknown";

export interface WorksheetSourceClassification {
  readonly traffic_source_class: WorksheetTrafficSourceClass;
  readonly source_channel: WorksheetSourceChannel;
}

export type WorksheetCtaLocation =
  | "hero_primary"
  | "hero_inline_fallback"
  | "bottom_primary"
  | "bottom_inline_fallback";

export type WorksheetDeliveryMode = "download" | "inline_view" | "native_link";

export type WorksheetInputModality = "keyboard" | "pointer";

const EDITORIAL_UTM_MEDIA = new Set([
  "editorial",
  "article",
  "guest_post",
  "guest-post",
  "publication",
  "newsletter",
  "syndication",
  "byline",
  "partner_article",
]);

const EDITORIAL_UTM_SOURCES = new Set([
  "editorial",
  "article",
  "publication",
  "substack",
  "medium",
  "linkedin",
  "linkedin_article",
  "attorney_at_work",
  "attorneyatwork",
  "plaintiff_magazine",
  "plaintiffmagazine",
  "advocate_magazine",
  "advocatemagazine",
  "trial_journal",
  "bar_journal",
  "abajournal",
  "law_com",
  "jdsupra",
  "natlawreview",
  "lexblog",
  "abovethelaw",
]);

const EDITORIAL_REFERRER_DOMAINS = [
  "attorneyatwork.com",
  "plaintiffmagazine.com",
  "advocatemagazine.com",
  "abajournal.com",
  "law.com",
  "jdsupra.com",
  "natlawreview.com",
  "lexblog.com",
  "abovethelaw.com",
  "substack.com",
  "medium.com",
  "linkedin.com",
  "lnkd.in",
  "lawyerist.com",
  "clio.com",
  "aajsite.org",
  "justice.org",
] as const;

const SEARCH_REFERRER_DOMAINS = [
  "google.com",
  "bing.com",
  "duckduckgo.com",
  "search.yahoo.com",
  "ecosia.org",
  "perplexity.ai",
  "search.brave.com",
] as const;

const INTERNAL_HOSTS = new Set(["www.catenaos.com", "catenaos.com"]);

function normalizeHost(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.hostname.toLowerCase().replace(/\.$/, "") || null;
  } catch {
    return null;
  }
}

function hostMatchesDomainList(
  host: string,
  domains: readonly string[],
): boolean {
  for (const domain of domains) {
    if (host === domain || host.endsWith(`.${domain}`)) {
      return true;
    }
  }
  return false;
}

function isGoogleSearchHost(host: string): boolean {
  return /^(?:www\.)?google\.[a-z.]{2,}$/i.test(host);
}

/**
 * Classify worksheet visit source into a strictly bounded closed enum.
 * Raw referrer URLs, full query strings, paths, and identifiers are never returned.
 */
export function classifyWorksheetSource(input: {
  search?: string;
  referrer?: string;
  currentHost?: string;
}): WorksheetSourceClassification {
  const params = new URLSearchParams(input.search ?? "");
  const utmMedium = (params.get("utm_medium") ?? "").trim().toLowerCase();
  const utmSource = (params.get("utm_source") ?? "").trim().toLowerCase();

  if (
    EDITORIAL_UTM_MEDIA.has(utmMedium) ||
    EDITORIAL_UTM_SOURCES.has(utmSource)
  ) {
    return {
      traffic_source_class: "editorial_referral",
      source_channel: "known_editorial",
    };
  }

  const refHost = normalizeHost(input.referrer ?? "");
  const activeHost = (input.currentHost ?? "").trim().toLowerCase();

  if (refHost) {
    if (
      INTERNAL_HOSTS.has(refHost) ||
      (activeHost.length > 0 && refHost === activeHost)
    ) {
      return {
        traffic_source_class: "internal_catena",
        source_channel: "catena_site",
      };
    }

    if (hostMatchesDomainList(refHost, EDITORIAL_REFERRER_DOMAINS)) {
      return {
        traffic_source_class: "editorial_referral",
        source_channel: "known_editorial",
      };
    }

    if (
      isGoogleSearchHost(refHost) ||
      hostMatchesDomainList(refHost, SEARCH_REFERRER_DOMAINS)
    ) {
      return {
        traffic_source_class: "organic_search",
        source_channel: "search",
      };
    }

    return {
      traffic_source_class: "other_referral",
      source_channel: "external_other",
    };
  }

  return {
    traffic_source_class: "direct_or_unknown",
    source_channel: "direct_or_unknown",
  };
}

export function buildWorksheetActivationProps(input: {
  worksheetId: string;
  worksheetVersion: string;
  filename: string;
  ctaLocation: WorksheetCtaLocation;
  deliveryMode: WorksheetDeliveryMode;
  inputModality: WorksheetInputModality;
  source: WorksheetSourceClassification;
}) {
  return {
    worksheet_id: input.worksheetId,
    worksheet_version: input.worksheetVersion,
    asset_filename: input.filename,
    asset_format: "pdf" as const,
    cta_location: input.ctaLocation,
    delivery_mode: input.deliveryMode,
    input_modality: input.inputModality,
    traffic_source_class: input.source.traffic_source_class,
    source_channel: input.source.source_channel,
    save_inferred: false as const,
  };
}

export function buildWorksheetResponseProps(input: {
  worksheetId: string;
  worksheetVersion: string;
  filename: string;
  ctaLocation: WorksheetCtaLocation;
  deliveryMode: WorksheetDeliveryMode;
  httpStatus: number;
  contentType: string;
  byteLength: number;
  source: WorksheetSourceClassification;
}) {
  return {
    worksheet_id: input.worksheetId,
    worksheet_version: input.worksheetVersion,
    asset_filename: input.filename,
    asset_format: "pdf" as const,
    cta_location: input.ctaLocation,
    delivery_mode: input.deliveryMode,
    http_status: input.httpStatus,
    content_type: input.contentType,
    byte_length: input.byteLength,
    response_verified: true as const,
    save_inferred: false as const,
    traffic_source_class: input.source.traffic_source_class,
    source_channel: input.source.source_channel,
  };
}
