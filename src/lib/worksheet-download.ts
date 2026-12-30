import { readFile } from "node:fs/promises";
import path from "node:path";

export const WORKSHEET_PDF_FILENAME = "Catena_One_Charge_Worksheet.pdf";
export const WORKSHEET_PDF_SHA256 =
  "7F5EBC39FE4D5DE827FF5BD2A95ABCC1582B3036F834DD548CA8750EEF8810D7";

const ETAG = `"sha256-${WORKSHEET_PDF_SHA256.toLowerCase()}"`;

function getAssetPath(cwd: string): string {
  return path.join(
    cwd,
    "src",
    "assets",
    "worksheets",
    WORKSHEET_PDF_FILENAME,
  );
}

export function buildWorksheetPdfHeaders(
  byteLength: number,
  options: { inline: boolean; deploymentEnvironment?: string },
): Record<string, string> {
  const isProd = options.deploymentEnvironment === "production";
  const disposition = options.inline ? "inline" : "attachment";
  return {
    "Content-Type": "application/pdf",
    "Content-Length": String(byteLength),
    "Content-Disposition": `${disposition}; filename="${WORKSHEET_PDF_FILENAME}"`,
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Robots-Tag": "noindex, nofollow",
    ETag: ETAG,
    "Cache-Control": isProd
      ? "public, max-age=3600, must-revalidate"
      : "private, no-store, max-age=0",
  };
}

export async function serveOneChargeWorksheetPdf(
  request: Request,
  options: {
    headOnly?: boolean;
    cwd?: string;
    deploymentEnvironment?: string;
  } = {},
): Promise<Response> {
  const url = new URL(request.url);
  const inline = url.searchParams.get("view") === "inline";
  const bytes = await readFile(getAssetPath(options.cwd ?? process.cwd()));
  const headers = buildWorksheetPdfHeaders(bytes.byteLength, {
    inline,
    deploymentEnvironment: options.deploymentEnvironment,
  });

  if (options.headOnly) {
    return new Response(null, { status: 200, headers });
  }

  return new Response(new Uint8Array(bytes), { status: 200, headers });
}
