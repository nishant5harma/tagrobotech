import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Check, ClipboardCheck, MonitorSmartphone } from "lucide-react";

const SPARES_FEATURES = [
  "Stock by plant, store, machine and bin",
  "Stock-out, below-minimum and excess status for each part",
  "Create audits, assign them and record counts",
  "Exceptions list, then close and sign-off",
  "Part search by ID, name or barcode",
  "Excel import, plus user and role control",
];

const SPARES_SCREENS = [
  {
    src: "/images/software/spares-audit-management.webp",
    alt: "Audit list in the spares software showing store, auditor, status and progress",
    caption: "Audits with status and progress",
  },
  {
    src: "/images/software/spare-parts-list.webp",
    alt: "Spare parts list showing machine, category, criticality, stock and status",
    caption: "Spare parts list with stock status",
  },
];

const OTHER_PRODUCTS = [
  {
    icon: MonitorSmartphone,
    title: "Asset Management Software (AMS)",
    description:
      "One register for your assets, with their location, owner and status. Teams can scan RFID, barcode or QR tags and run verification from the same system.",
    link: "/solutions/ams-applications",
    linkText: "See AMS",
  },
  {
    icon: ClipboardCheck,
    title: "Checklist Software",
    description:
      "Replace paper checklists with digital ones for your teams and sites. Tell us which checks you do today and we will show you how it works.",
    link: "/contact",
    linkText: "Request a demo",
  },
  {
    icon: CalendarDays,
    title: "Event Management Software",
    description:
      "Manage your events in software instead of separate sheets and messages. Tell us about your events and we will show you how it works.",
    link: "/contact",
    linkText: "Request a demo",
  },
];

export default function SoftwareProductsSection() {
  return (
    <section id="our-software" className="scroll-mt-28 bg-white py-16 sm:py-20">
      <div className="mx-auto w-[min(92%,1320px)] px-4">
        <div className="max-w-3xl">
          <h2 className="text-[clamp(2rem,4vw,3.2rem)] font-bold leading-[1.08] tracking-tight text-[#0f2744]">
            Our software
          </h2>
          <p className="mt-5 text-[15px] leading-8 text-neutral-600 sm:text-[16px]">
            Software for assets, spares and tools, checklists and events. Use one, or ask us about using them together.
          </p>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center">
          <div>
            <h3 className="text-[clamp(1.6rem,2.6vw,2.2rem)] font-bold leading-tight text-[#0f2744]">
              Spares &amp; Tools Management
            </h3>
            <p className="mt-4 text-[15px] leading-8 text-neutral-600 sm:text-[16px]">
              Know which spare parts and tools you have, where they are kept and what is running low. Physical counts and
              stock records stay in one place.
            </p>
            <ul className="mt-6 space-y-3">
              {SPARES_FEATURES.map((feature) => (
                <li key={feature} className="flex gap-3 text-[15px] leading-7 text-[#0f2744]">
                  <Check className="mt-1 h-5 w-5 shrink-0 text-[#c2410c]" aria-hidden="true" />
                  {feature}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#f97316] px-6 py-3.5 text-[14px] font-semibold text-white transition hover:bg-[#ea580c]"
              >
                Request a demo
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/solutions/stores-spares-audit"
                className="inline-flex items-center justify-center rounded-full border border-[#0f2744]/15 bg-white px-6 py-3.5 text-[14px] font-semibold text-[#0f2744] transition hover:border-[#0f2744]/30"
              >
                Stores and spares audit
              </Link>
            </div>
          </div>

          <Image
            src="/images/software/spares-inventory-dashboard.webp"
            alt="Stores and spares dashboard showing store value, critical items, inventory accuracy and open audits"
            width={1600}
            height={1000}
            sizes="(min-width: 1024px) 58vw, 92vw"
            className="h-auto w-full rounded-xl border border-[#0f2744]/10"
          />
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {SPARES_SCREENS.map((screen) => (
            <figure key={screen.src}>
              <Image
                src={screen.src}
                alt={screen.alt}
                width={1600}
                height={1000}
                sizes="(min-width: 640px) 46vw, 92vw"
                className="h-auto w-full rounded-xl border border-[#0f2744]/10"
              />
              <figcaption className="mt-3 text-[14px] text-neutral-600">{screen.caption}</figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-4 text-[13px] text-neutral-500">Screens show sample names and values.</p>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {OTHER_PRODUCTS.map(({ icon: Icon, title, description, link, linkText }) => (
            <article key={title} className="flex flex-col rounded-2xl border border-[#0f2744]/10 bg-[#f8fafc] p-6 sm:p-7">
              <Icon className="h-7 w-7 text-[#0f2744]" aria-hidden="true" />
              <h3 className="mt-5 text-[19px] font-bold leading-snug text-[#0f2744]">{title}</h3>
              <p className="mt-3 text-[15px] leading-7 text-neutral-600">{description}</p>
              <Link
                href={link}
                aria-label={`${linkText}: ${title}`}
                className="mt-auto inline-flex items-center gap-2 pt-5 text-[14px] font-semibold text-[#c2410c] hover:underline"
              >
                {linkText}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
