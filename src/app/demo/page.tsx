import type { Metadata, Viewport } from "next";
import {
  DEMO_CATALOG,
  DEMO_VIEWPORT,
  DemoWatchPage,
  buildDemoMetadata,
} from "@/lib/demos";

const defaultSpec = DEMO_CATALOG.catenamonday;

export const viewport: Viewport = DEMO_VIEWPORT;

export const metadata: Metadata = buildDemoMetadata(
  defaultSpec,
  "/demo/catenamonday"
);

export default function DemoIndexRoute() {
  return <DemoWatchPage spec={defaultSpec} />;
}
