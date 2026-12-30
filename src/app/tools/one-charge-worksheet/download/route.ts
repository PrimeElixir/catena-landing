import { serveOneChargeWorksheetPdf } from "@/lib/worksheet-download";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return serveOneChargeWorksheetPdf(request, {
    headOnly: false,
    deploymentEnvironment: process.env.VERCEL_ENV,
  });
}

export async function HEAD(request: Request) {
  return serveOneChargeWorksheetPdf(request, {
    headOnly: true,
    deploymentEnvironment: process.env.VERCEL_ENV,
  });
}
