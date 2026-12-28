/**
 * Shared SEO helpers: the public site address, canonical URLs, page titles and
 * JSON-LD builders. Keep every absolute URL on the www host.
 */

export const SITE_NAME = "Tag RoBo Tech";

const PRODUCTION_SITE_URL = "https://www.tagrobotech.com";

/** Hosts that are this website (or a dev copy of it), so a canonical on them is rewritten to SITE_URL. */
const OWN_HOSTS = new Set([
  "tagrobotech.com",
  "www.tagrobotech.com",
  "localhost",
  "127.0.0.1",
  "13.234.29.101",
]);

function readSiteUrl() {
  const fromEnv = (process.env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/\/$/, "");
  // Never let a development address leak into production pages.
  if (!fromEnv || /localhost|127\.0\.0\.1/.test(fromEnv)) return PRODUCTION_SITE_URL;
  return fromEnv;
}

export const SITE_URL = readSiteUrl();

export function absoluteUrl(path: string) {
  if (/^https?:\/\//i.test(path)) return path;
  const clean = path.startsWith("/") ? path : `/${path}`;
  return clean === "/" ? `${SITE_URL}/` : `${SITE_URL}${clean}`;
}

/**
 * The public address of an image for Open Graph and JSON-LD. The CMS can return uploads
 * on the server's own IP, which does not serve them, so /uploads files always use SITE_URL.
 */
export function publicImageUrl(src: unknown) {
  const raw = typeof src === "string" ? src.trim() : "";
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) {
    try {
      const { pathname } = new URL(raw);
      if (pathname.startsWith("/uploads/")) return absoluteUrl(pathname);
    } catch {
      // Malformed URL: return it unchanged.
    }
    return raw;
  }
  return absoluteUrl(raw);
}

/**
 * The canonical URL for a page. A canonical stored in the CMS is kept only when it
 * points to another website; any address on this site (www, non-www, localhost,
 * relative, or a path that does not exist) becomes the page's own www address.
 */
export function resolveCanonical(stored: unknown, ownPath: string) {
  const raw = typeof stored === "string" ? stored.trim() : "";
  if (raw && /^https?:\/\//i.test(raw)) {
    try {
      const host = new URL(raw).hostname.toLowerCase();
      if (!OWN_HOSTS.has(host)) return raw;
    } catch {
      // Malformed URL: fall through to the page's own address.
    }
  }
  return absoluteUrl(ownPath);
}

const BRAND = String.raw`Tag\s*Robo\s*Tech|TagRobotech`;
const BRAND_SUFFIX = new RegExp(String.raw`\s*[|\-–—:]\s*(?:${BRAND})(?:\s+(?:Blog|Industry Solutions))?\s*$`, "i");
const BRAND_PREFIX = new RegExp(String.raw`^\s*(?:${BRAND})\s*[|\-–—:]\s*`, "i");

/**
 * Removes the brand from a page title, because the root layout's title template
 * already appends " | Tag RoBo Tech".
 */
export function cleanPageTitle(title: string) {
  let value = String(title || "").trim();
  let previous = "";
  while (value && value !== previous) {
    previous = value;
    value = value.replace(BRAND_SUFFIX, "").replace(BRAND_PREFIX, "").trim();
  }
  return value || String(title || "").trim();
}

export type BreadcrumbItem = { name: string; path: string };

export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function organizationId() {
  return `${SITE_URL}/#organization`;
}

export type FaqEntry = { question: string; answer: string };

export function buildFaqSchema(items: FaqEntry[]) {
  const entries = items.filter((item) => item.question.trim() && item.answer.trim());
  if (entries.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: entries.map((item) => ({
      "@type": "Question",
      name: item.question.trim(),
      acceptedAnswer: { "@type": "Answer", text: item.answer.trim() },
    })),
  };
}

/** Serialises JSON-LD safely for a <script> tag. */
export function jsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** Section paths that have no index page of their own, so must not be linked. */
const PATHS_WITHOUT_INDEX = new Set(["/solutions", "/features", "/resources"]);

/** Returns the crumb's href when it is safe to link, otherwise null (render as text). */
export function linkableCrumbHref(href: string | null | undefined) {
  if (!href) return null;
  const path = href.replace(/[?#].*$/, "").replace(/\/+$/, "") || "/";
  return PATHS_WITHOUT_INDEX.has(path) ? null : href;
}
