import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

// Rebuilt at most every 5 minutes so newly published CMS pages appear without a deploy.
export const revalidate = 300;

const CMS_API_URL =
  process.env.CMS_API_URL || process.env.NEXT_PUBLIC_CMS_API_URL || "http://localhost:4000";

/** Pages with their own route in app/ (not served from a CMS slug route). */
const STATIC_PATHS: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/services", priority: 0.9 },
  { path: "/software", priority: 0.9 },
  { path: "/about", priority: 0.7 },
  { path: "/tools", priority: 0.7 },
  { path: "/clients", priority: 0.7 },
  { path: "/contact", priority: 0.7 },
  { path: "/far-verification", priority: 0.7 },
  { path: "/blog", priority: 0.6 },
  { path: "/case-studies", priority: 0.6 },
  { path: "/resources/insights", priority: 0.5 },
  { path: "/how-we-help.html", priority: 0.5 },
];

const ROUTE_PREFIX: Record<string, string> = {
  solution: "/solutions/",
  feature: "/features/",
  service: "/services/",
  resource: "/resources/",
  blog: "/blog/",
  case_study: "/case-studies/",
};

const PRIORITY: Record<string, number> = {
  solution: 0.8,
  service: 0.8,
  feature: 0.6,
  resource: 0.6,
  blog: 0.6,
  case_study: 0.6,
};

/** Test and copy pages that are published but should not be offered to search engines. */
function isTestSlug(slug: string) {
  return /(^|-)(test|tesing|testing|copy)(-|$)/i.test(slug);
}

type SitemapRow = { slug: string; page_type: string; updated_at: string | null; robots: string };

async function getPublishedRows(): Promise<SitemapRow[]> {
  try {
    const response = await fetch(`${CMS_API_URL}/api/public/sitemap`, { next: { revalidate } });
    if (!response.ok) return [];
    const payload = (await response.json()) as { items?: SitemapRow[] };
    return payload.items ?? [];
  } catch (error) {
    console.error("Sitemap CMS fetch error:", error);
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const rows = await getPublishedRows();
  const lastModifiedByPath = new Map<string, Date>();
  const entries: MetadataRoute.Sitemap = [];

  for (const row of rows) {
    const slug = String(row.slug || "").replace(/^\//, "");
    const updated = row.updated_at ? new Date(row.updated_at) : undefined;
    if (row.page_type === "page") {
      // CMS entries behind a static route (about, services...): only borrow their date.
      if (updated) lastModifiedByPath.set(slug ? `/${slug}` : "/", updated);
      continue;
    }

    const prefix = ROUTE_PREFIX[row.page_type];
    if (!prefix || !slug || isTestSlug(slug)) continue;
    if (/noindex/i.test(row.robots || "")) continue;

    entries.push({
      url: absoluteUrl(`${prefix}${slug}`),
      ...(updated && !Number.isNaN(updated.getTime()) ? { lastModified: updated } : {}),
      priority: PRIORITY[row.page_type] ?? 0.5,
    });
  }

  const staticEntries: MetadataRoute.Sitemap = STATIC_PATHS.map(({ path, priority }) => {
    const updated = lastModifiedByPath.get(path);
    return {
      url: absoluteUrl(path),
      ...(updated && !Number.isNaN(updated.getTime()) ? { lastModified: updated } : {}),
      priority,
    };
  });

  return [...staticEntries, ...entries];
}
