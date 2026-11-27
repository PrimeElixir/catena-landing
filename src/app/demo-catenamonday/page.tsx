import type { Metadata, Viewport } from "next";
import {
  DEMO_CATALOG,
  DEMO_VIEWPORT,
  DemoWatchPage,
  buildDemoMetadata,
} from "@/lib/demos";

const spec = DEMO_CATALOG.catenamonday;

export const viewport: Viewport = DEMO_VIEWPORT;

export const metadata: Metadata = buildDemoMetadata(
  spec,
  "/demo/catenamonday"
);

export default function CatenaMondayDirectRoute() {
  return <DemoWatchPage spec={spec} />;
}
