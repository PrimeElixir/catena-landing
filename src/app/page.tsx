import { HomeExperience } from "@/components/HomeExperience";
import { RouteTelemetry } from "@/components/RouteTelemetry";
import { buildHomepageJsonLd } from "@/data/homepage";

export default function HomePage() {
  const jsonLd = buildHomepageJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <RouteTelemetry route="home" />
      <HomeExperience />
    </>
  );
}
