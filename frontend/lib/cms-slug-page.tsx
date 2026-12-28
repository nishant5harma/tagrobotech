import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CmsEditorialPageExperience from "@/components/CmsEditorialPageExperience";
import CmsResourcePageExperience from "@/components/CmsResourcePageExperience";
import CmsStructuredData from "@/components/CmsStructuredData";
import Footer from "@/components/Footer";
import SiteNavbar from "@/components/SiteNavbar";
import { getPublishedPage } from "@/lib/cms";
import { SITE_NAME, cleanPageTitle, publicImageUrl, resolveCanonical } from "@/lib/seo";

type CmsSlugPageProps = {
  params: Promise<{ slug: string }>;
  pageType: "resource" | "feature" | "solution" | "service" | "blog" | "case_study";
  notFoundTitle: string;
};

export function getPublicPath(page: {
  slug: string;
  page_type: string;
}) {
  const cleanSlug = page.slug.replace(/^\//, "");
  if (page.page_type === "resource") return `/resources/${cleanSlug}`;
  if (page.page_type === "feature") return `/features/${cleanSlug}`;
  if (page.page_type === "solution") return `/solutions/${cleanSlug}`;
  if (page.page_type === "service") return `/services/${cleanSlug}`;
  if (page.page_type === "blog") return `/blog/${cleanSlug}`;
  if (page.page_type === "case_study") return `/case-studies/${cleanSlug}`;
  return page.slug === "/" ? "/" : `/${cleanSlug}`;
}

/**
 * Applies the site-wide SEO rules to any page's metadata: the brand is removed from
 * the title (the root layout template adds it once) and the canonical and Open Graph
 * URL are set to the page's own www address.
 */
export function finalizeMetadata(metadata: Metadata, path: string): Metadata {
  const title = typeof metadata.title === "string" ? cleanPageTitle(metadata.title) : metadata.title;
  const canonical = resolveCanonical(
    typeof metadata.alternates?.canonical === "string" ? metadata.alternates.canonical : "",
    path
  );

  return {
    ...metadata,
    title,
    alternates: { ...metadata.alternates, canonical },
    openGraph: {
      siteName: SITE_NAME,
      ...metadata.openGraph,
      url: canonical,
    },
  };
}

export function buildCmsMetadata(page: NonNullable<Awaited<ReturnType<typeof getPublishedPage>>>): Metadata {
  const seo = (page.seo ?? {}) as Record<string, unknown>;
  const title = cleanPageTitle(String(seo.meta_title || page.page.title));
  const description = String(seo.meta_description || page.page.excerpt || page.page.title);
  const canonicalPath = getPublicPath(page.page);
  const canonicalUrl = resolveCanonical(seo.canonical_url, canonicalPath);
  const ogTitle = cleanPageTitle(String(seo.og_title || title));
  const ogDescription = String(seo.og_description || description);
  const ogImageUrl = publicImageUrl(seo.og_image_url || page.page.featured_image_url);
  const robots = String(seo.robots || "index,follow");
  const metaKeywords = String(seo.meta_keywords || "")
    .split(",")
    .map((keyword) => keyword.trim())
    .filter(Boolean);
  const metadata: Metadata = {
    title,
    description,
    ...(metaKeywords.length > 0 ? { keywords: metaKeywords } : {}),
    alternates: { canonical: canonicalUrl },
    robots,
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      siteName: SITE_NAME,
      type: page.page.page_type === "blog" ? "article" : "website",
      url: canonicalUrl,
      images: ogImageUrl
        ? [{ url: ogImageUrl, alt: String(seo.og_image_alt || page.page.title) }]
        : undefined,
    },
    twitter: {
      card: ogImageUrl ? "summary_large_image" : "summary",
      title: ogTitle,
      description: ogDescription,
      images: ogImageUrl ? [ogImageUrl] : undefined,
    },
  };

  return metadata;
}

export async function generateCmsSlugMetadata({
  params,
  notFoundTitle,
}: Pick<CmsSlugPageProps, "params" | "notFoundTitle">): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPublishedPage(slug);

  if (!page) {
    return { title: notFoundTitle, robots: "noindex,follow" };
  }

  return buildCmsMetadata(page);
}

/**
 * Metadata for a page with its own route (About, Contact...). Uses the CMS entry for
 * `slug` when one is published, otherwise `fallback`; either way the canonical is `path`.
 */
export async function getMetadataForStaticSlug(
  slug: string,
  fallback: Metadata,
  path: string = slug === "/" ? "/" : `/${slug.replace(/^\//, "")}`
): Promise<Metadata> {
  const page = await getPublishedPage(slug);
  if (!page) return finalizeMetadata(fallback, path);
  return finalizeMetadata(buildCmsMetadata(page), path);
}

export async function renderCmsSlugPage({ params, pageType }: CmsSlugPageProps) {
  const { slug } = await params;
  const page = await getPublishedPage(slug);

  if (!page || page.page.page_type !== pageType) {
    notFound();
  }

  return (
    <>
      <SiteNavbar />
      <CmsStructuredData page={page} />
      {pageType === "blog" || pageType === "case_study" ? (
        <CmsEditorialPageExperience page={page} />
      ) : (
        <CmsResourcePageExperience page={page} />
      )}
      {!["landing-page", "stores-spares-audit", "fixed-assets-audit", "construction-audit"].includes(
        page.page.slug
      ) ? (
        <Footer />
      ) : null}
    </>
  );
}
