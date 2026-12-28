import type { CmsPageResponse } from "@/lib/cms";
import {
  SITE_NAME,
  absoluteUrl,
  buildBreadcrumbSchema,
  cleanPageTitle,
  jsonLd,
  organizationId,
  publicImageUrl,
  type BreadcrumbItem,
} from "@/lib/seo";

type CmsStructuredDataProps = {
  page: CmsPageResponse;
};

function getPublicPath(page: CmsPageResponse["page"]) {
  const cleanSlug = page.slug.replace(/^\//, "");
  if (page.page_type === "resource") return `/resources/${cleanSlug}`;
  if (page.page_type === "feature") return `/features/${cleanSlug}`;
  if (page.page_type === "solution") return `/solutions/${cleanSlug}`;
  if (page.page_type === "service") return `/services/${cleanSlug}`;
  if (page.page_type === "blog") return `/blog/${cleanSlug}`;
  if (page.page_type === "case_study") return `/case-studies/${cleanSlug}`;
  return page.slug === "/" ? "/" : `/${cleanSlug}`;
}

/** Section crumbs only for sections that have their own index page. */
const SECTION_CRUMBS: Record<string, BreadcrumbItem> = {
  blog: { name: "Blog", path: "/blog" },
  case_study: { name: "Case Studies", path: "/case-studies" },
  service: { name: "Services", path: "/services" },
};

function buildDefaultSchema(page: CmsPageResponse, url: string) {
  if (page.page.page_type === "blog") {
    return {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: page.page.title,
      description: page.page.excerpt || page.page.title,
      datePublished: page.page.published_at || undefined,
      author: page.page.author_name ? { "@type": "Person", name: page.page.author_name } : undefined,
      image: publicImageUrl(page.page.featured_image_url) || undefined,
      mainEntityOfPage: url,
      publisher: { "@id": organizationId() },
    };
  }

  if (page.page.page_type === "case_study") {
    return {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: page.page.title,
      description: page.page.excerpt || page.page.title,
      datePublished: page.page.published_at || undefined,
      about: page.page.industry || undefined,
      image: publicImageUrl(page.page.featured_image_url) || undefined,
      mainEntityOfPage: url,
      publisher: { "@id": organizationId() },
    };
  }

  if (page.page.page_type === "solution" || page.page.page_type === "service") {
    const seo = (page.seo ?? {}) as Record<string, unknown>;
    return {
      "@context": "https://schema.org",
      "@type": "Service",
      name: cleanPageTitle(String(seo.meta_title || page.page.title)),
      description: String(seo.meta_description || page.page.excerpt || page.page.title),
      url,
      provider: { "@id": organizationId(), name: SITE_NAME },
      areaServed: { "@type": "Country", name: "India" },
    };
  }

  return null;
}

export default function CmsStructuredData({ page }: CmsStructuredDataProps) {
  const seo = (page.seo ?? {}) as Record<string, unknown>;
  const path = getPublicPath(page.page);
  const url = absoluteUrl(path);
  const schema = seo.schema_json ?? buildDefaultSchema(page, url);

  const crumbs: BreadcrumbItem[] = [{ name: "Home", path: "/" }];
  const section = SECTION_CRUMBS[page.page.page_type];
  if (section) crumbs.push(section);
  if (path !== "/") crumbs.push({ name: page.page.title, path });
  const breadcrumb = crumbs.length > 1
    ? { "@context": "https://schema.org", ...buildBreadcrumbSchema(crumbs) }
    : null;

  return (
    <>
      {schema ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
      ) : null}
      {breadcrumb ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumb) }} />
      ) : null}
    </>
  );
}
