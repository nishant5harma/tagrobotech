import type { Metadata } from "next";
import HomeExperience from "@/components/HomeExperience";
import {
  getAboutSectionFromPage,
  getClientsSectionFromPage,
  getHeroSectionFromPage,
  getPublishedPage,
  getTrackSectionFromPage,
  getTechnologyPlatformSectionFromPage,
  getTrustedIndustriesSectionFromPage,
  getFootprintsSectionFromPage,
  getTestimonialsSectionFromPage,
  getMoreClientsSectionFromPage,
  toClientCarouselData,
} from "@/lib/cms";
import { getMetadataForStaticSlug } from "@/lib/cms-slug-page";
import { SITE_NAME } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const metadata = await getMetadataForStaticSlug(process.env.CMS_HOME_SLUG || "/", {
    title: "Pioneers of Enterprise Asset Tracking",
    description:
      "Tag RoBo Tech pioneered enterprise asset tracking in India — RFID, IoT, BLE, and robotics solutions for assets, inventory, fleet, and more.",
  }, "/");

  // The root layout's title template does not apply to the page in its own segment,
  // so the home page adds the brand itself.
  return typeof metadata.title === "string"
    ? { ...metadata, title: { absolute: `${metadata.title} | ${SITE_NAME}` } }
    : metadata;
}

export default async function Home() {
  const page = await getPublishedPage(process.env.CMS_HOME_SLUG || "/");
  const heroData = getHeroSectionFromPage(page);
  const clientsData = toClientCarouselData(getClientsSectionFromPage(page));
  const aboutData = getAboutSectionFromPage(page);
  const trackData = getTrackSectionFromPage(page);
  const technologyPlatformData = getTechnologyPlatformSectionFromPage(page);
  const trustedIndustriesData = getTrustedIndustriesSectionFromPage(page);
  const footprintsData = getFootprintsSectionFromPage(page);
  const testimonialsData = getTestimonialsSectionFromPage(page);
  const moreClientsData = getMoreClientsSectionFromPage(page);

  return (
    <HomeExperience
      heroData={heroData}
      clientsData={clientsData}
      aboutData={aboutData}
      trackData={trackData}
      technologyPlatformData={technologyPlatformData}
      trustedIndustriesData={trustedIndustriesData}
      footprintsData={footprintsData}
      testimonialsData={testimonialsData}
      moreClientsData={moreClientsData}
      sections={page?.sections ?? []}
      pageTitle={page?.page.title ?? "Home"}
    />
  );
}
