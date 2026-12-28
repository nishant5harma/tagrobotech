import type { Metadata } from "next";
import ContentArchivePage from "@/components/ContentArchivePage";
import Footer from "@/components/Footer";
import SiteNavbar from "@/components/SiteNavbar";
import { getPublishedContentList } from "@/lib/cms";
import { getMetadataForStaticSlug } from "@/lib/cms-slug-page";

export async function generateMetadata(): Promise<Metadata> {
  return getMetadataForStaticSlug("case-studies", {
    title: "Case Studies | Tag RoBo Tech",
    description:
      "Case studies on fixed asset verification, RFID and barcode tracking, drawn from official public reports, with practical lessons for your own sites.",
  });
}

export default async function CaseStudiesPage() {
  const items = await getPublishedContentList("case_study", { limit: 24 });

  return (
    <>
      <SiteNavbar />
      <ContentArchivePage
        title="Case Studies"
        description="Practical lessons in asset verification, tagging and tracking, drawn from official public reports."
        eyebrow="Case Studies"
        items={items}
        basePath="/case-studies"
      />
      <Footer />
    </>
  );
}
