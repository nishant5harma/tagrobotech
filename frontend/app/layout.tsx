import type { Metadata } from "next";
import { Space_Grotesk } from "next/font/google";
import "./globals.css";
import { getFooterSettings, getSiteBrandingSettings } from "@/lib/site-settings";
import { SITE_NAME, SITE_URL, absoluteUrl, jsonLd, organizationId } from "@/lib/seo";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteBrandingSettings();
  const faviconUrl = settings.favicon_url || undefined;

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: settings.default_title?.trim() || SITE_NAME,
      template: `%s | ${SITE_NAME}`,
    },
    description: settings.default_description,
    openGraph: { siteName: SITE_NAME, locale: "en_IN", type: "website" },
    icons: faviconUrl
      ? {
          icon: faviconUrl,
          shortcut: faviconUrl,
          apple: faviconUrl,
        }
      : undefined,
  };
}

/** Splits "Suncity Success Tower, Sector-65, Gurugram — 122018" into schema.org address parts. */
function parseIndianAddress(text: string) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return null;
  const postalCode = clean.match(/\b\d{6}\b/)?.[0];
  const cityMatch = clean.match(/\b(Gurugram|Gurgaon)\b/i);
  const street = (cityMatch ? clean.slice(0, cityMatch.index) : clean)
    .replace(/[\s,—–-]+$/, "")
    .trim();

  return {
    "@type": "PostalAddress",
    streetAddress: street || clean,
    addressLocality: "Gurugram",
    addressRegion: "Haryana",
    ...(postalCode ? { postalCode } : {}),
    addressCountry: "IN",
  };
}

async function buildSiteSchema() {
  const [footer, branding] = await Promise.all([getFooterSettings(), getSiteBrandingSettings()]);
  const contact = footer.contact;
  const phone = contact.sales_phone ? `+91${contact.sales_phone.replace(/\D/g, "").slice(-10)}` : undefined;
  const logo = absoluteUrl(branding.navbar_logo_url || "/images/Tag-Robo-Tech.png");
  const sameAs = footer.social_links.map((link) => link.href).filter((href) => /^https?:\/\//.test(href));
  const address = parseIndianAddress(contact.head_office || "");

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "LocalBusiness"],
        "@id": organizationId(),
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        logo,
        image: logo,
        description: branding.default_description || undefined,
        ...(contact.email ? { email: contact.email } : {}),
        ...(phone ? { telephone: phone } : {}),
        ...(address ? { address } : {}),
        areaServed: { "@type": "Country", name: "India" },
        knowsAbout: [
          "Physical verification of fixed assets",
          "Fixed asset register reconciliation",
          "Asset tagging",
          "RFID asset tracking",
          "Asset management software",
        ],
        ...(sameAs.length ? { sameAs } : {}),
        ...(phone
          ? {
              contactPoint: [
                {
                  "@type": "ContactPoint",
                  telephone: phone,
                  contactType: "sales",
                  areaServed: "IN",
                  availableLanguage: ["en"],
                },
              ],
            }
          : {}),
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        publisher: { "@id": organizationId() },
        inLanguage: "en-IN",
      },
    ],
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteSchema = await buildSiteSchema();

  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(siteSchema) }}
        />
        {children}
      </body>
    </html>
  );
}
