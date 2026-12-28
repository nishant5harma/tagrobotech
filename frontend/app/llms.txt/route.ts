import { getPublishedContentList, type CmsContentListItem } from "@/lib/cms";
import { getFooterSettings } from "@/lib/site-settings";
import { SITE_NAME, absoluteUrl } from "@/lib/seo";

// Plain-text guide for AI assistants (https://llmstxt.org). Read from the CMS on each
// request so new articles and case studies appear without a deploy.
export const dynamic = "force-dynamic";

const SERVICES: [string, string, string][] = [
  ["Physical asset verification", "/solutions/physical-verification", "On-site counting and matching of fixed assets with the fixed asset register (FAR)"],
  ["Fixed assets audit", "/solutions/fixed-assets-audit", "FAR reconciliation, missing and unrecorded assets, exception reports"],
  ["QR code tagging", "/solutions/qr-code-tagging", "QR and barcode asset tags linked to the register"],
  ["RFID tagging", "/solutions/rfid-tagging", "RFID tags for fast counting of many assets"],
  ["RFID asset tracking", "/solutions/rfid-asset-tracking", "Fixed and handheld RFID reading"],
  ["IT asset tracking", "/solutions/it-asset-tracking", "Laptops, servers and other IT equipment"],
  ["Stores and spares audit", "/solutions/stores-spares-audit", "Verification of spare parts and stores"],
  ["GPS and fleet", "/features/gps-fleet", "Location tracking for vehicles and movable equipment"],
  ["BLE and IoT sensors", "/features/ble-iot", "Presence, temperature and humidity signals"],
  ["Software products", "/software", "Asset management (AMS), spares and tools, checklist and event management software"],
  ["Asset management software", "/solutions/ams-applications", "Asset register, mobile verification and ERP integration"],
];

function oneLine(value: string | null | undefined) {
  return String(value ?? "").replace(/\s+/g, " ").trim();
}

function contentLinks(items: CmsContentListItem[], basePath: string) {
  return items.map((item) => {
    const excerpt = oneLine(item.excerpt);
    return `- [${oneLine(item.title)}](${absoluteUrl(`${basePath}/${item.slug}`)})${excerpt ? `: ${excerpt}` : ""}`;
  });
}

export async function GET() {
  const [footer, blogs, caseStudies] = await Promise.all([
    getFooterSettings(),
    getPublishedContentList("blog", { limit: 50 }),
    getPublishedContentList("case_study", { limit: 50 }),
  ]);
  const { contact } = footer;

  const lines = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_NAME} is an asset verification, tagging and tracking company based in Gurugram, India. It physically verifies fixed assets, tags them with QR codes, barcodes or RFID, matches them with the fixed asset register, and provides asset management software.`,
    "",
    "Typical customers are finance, audit, IT and operations teams with assets at one or many sites. Field teams work across India. For projects in other countries, contact the company to confirm availability.",
    "",
    "## Services",
    ...SERVICES.map(([name, path, text]) => `- [${name}](${absoluteUrl(path)}): ${text}`),
    "",
    "## Case studies",
    "Studies marked \"Public-record case study\" analyse published official sources. The organisations in them are not Tag RoBo Tech clients.",
    ...contentLinks(caseStudies, "/case-studies"),
    "",
    "## Guides",
    ...contentLinks(blogs, "/blog"),
    "",
    "## Contact",
    `- [Request a quote](${absoluteUrl("/contact")})`,
    ...(contact.sales_phone ? [`- Phone: +91 ${oneLine(contact.sales_phone)}`] : []),
    ...(contact.email ? [`- Email: ${oneLine(contact.email)}`] : []),
    ...(contact.head_office ? [`- Head office: ${oneLine(contact.head_office)}`] : []),
    `- [About the company](${absoluteUrl("/about")})`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=300" },
  });
}
