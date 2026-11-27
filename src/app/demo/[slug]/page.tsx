import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import {
  DEMO_CATALOG,
  DEMO_VIEWPORT,
  DemoWatchPage,
  buildDemoMetadata,
  resolveDemoSpec,
} from "@/lib/demos";

export const viewport: Viewport = DEMO_VIEWPORT;

export function generateStaticParams() {
  const slugs = new Set<string>();
  for (const spec of Object.values(DEMO_CATALOG)) {
    slugs.add(spec.slug);
    for (const alias of spec.aliases) {
      slugs.add(alias);
    }
  }
  return Array.from(slugs).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const spec = resolveDemoSpec(slug);
  if (!spec) return {};
  return buildDemoMetadata(spec, `/demo/${slug}`);
}

export default async function DemoSlugRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const spec = resolveDemoSpec(slug);
  if (!spec) notFound();
  return <DemoWatchPage spec={spec} />;
}
