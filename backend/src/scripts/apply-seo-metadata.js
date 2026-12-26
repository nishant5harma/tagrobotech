/**
 * One-off, idempotent SEO metadata update from the December 2026 SEO audit.
 * Only touches page_seo.meta_title / meta_description for the pages listed below.
 * Old values are written to backups/db/seo-metadata-before-<timestamp>.json first.
 *
 *   node src/scripts/apply-seo-metadata.js --dry-run   # show what would change
 *   node src/scripts/apply-seo-metadata.js             # apply
 *   node src/scripts/apply-seo-metadata.js --restore <file.json>
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import pool from "../db/pool.js";

const UPDATES = [
  // [page_type, slug, meta_title or null to keep, meta_description or null to keep]
  ["page", "about", "About Us: Fixed Asset Verification Company", null],
  ["page", "/", "Asset Verification, Tagging and Asset Software",
    "Physical asset verification, tagging and asset management software for companies across India and abroad. Field team, RFID and SAP-ready AMS in one place."],
  ["solution", "physical-verification", "Physical Asset Verification Services in India",
    "We count, tag and match your fixed assets with your register, then give you an audit-ready report. Pan-India teams. Ask for a one-site pilot."],
  ["solution", "ams-applications", "Fixed Asset Management Software (AMS) India",
    "Track every asset, run verification from a mobile app and keep your register in step with SAP. Book a free demo of our asset management software."],
  ["feature", "footprints-software", null,
    "Footprints by Tag RoBo Tech turns tag reads into live asset registers, dashboards, exception queues and audit-ready evidence for every site you manage."],
  ["feature", "rfid-tracking", null,
    "RFID tags, readers and field processes that keep high-volume asset identity accurate across plants, warehouses and fixed assets. Plan an RFID rollout."],
  ["feature", "ble-iot", null,
    "Add BLE beacons and IoT sensors when assets need presence, temperature, humidity or zone awareness beyond a static register. Explore BLE and IoT tracking."],
  ["feature", "gps-fleet", null,
    "Track vehicles, movable plant and yard equipment outdoors with GPS location that feeds your fleet view and fixed asset register. Explore GPS tracking."],
  ["feature", "nfc-beacon", null,
    "Use NFC taps and beacon checkpoints for controlled workflows where deliberate short-range reads matter more than bulk scanning. See how NFC tracking works."],
  ["feature", "hybrid-devices", null,
    "Combine RFID, BLE, GPS and NFC so each asset class gets the tracking mix that suits metal, outdoor, indoor and custody needs. Design a hybrid device plan."],
  ["feature", "live-dashboards", null,
    "Live dashboards show asset status, coverage, exceptions and programme progress to site teams, finance and leadership, with no wait for month-end reports."],
  ["feature", "erp-integration", null,
    "Sync verified physical asset data from Footprints with your ERP, fixed asset register and inventory master, including SAP, so your records match the floor."],
  ["feature", "alerts-workflows", null,
    "Turn tracking events into alerts and workflows so missing assets, unauthorised movement and overdue tasks get an owner and a closure date. Learn more."],
  ["feature", "robotics-verification", null,
    "Robotics-assisted scanning speeds up high-volume physical verification where manual sweeps are slow or inconsistent. See robotics-led asset verification."],
  ["feature", "field-physical-verification", null,
    "Structured field verification campaigns that prove fixed asset presence and condition across multi-site estates, with processes built for scale."],
  ["feature", "reconciliation", null,
    "Match physical reads to your fixed asset register and close matched, unmatched and disputed items with structured workflows. Get audit-ready faster."],
  ["feature", "multi-site-rollout", null,
    "Scale asset tracking from a successful pilot to a multi-site programme with repeatable playbooks, rollout support and local ownership at each site."],
  ["blog", "future-of-rfid", null,
    "How RFID is changing enterprise asset tracking, audits and operations across plants, hospitals and multi-site estates, and what it means for your FAR."],
  ["blog", "fixed-assets-management", "Fixed Asset Management: A Complete Guide",
    "A complete guide to fixed asset management: how to control, track and optimise business assets such as laptops, servers, machinery, furniture and vehicles."],
];

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BACKUP_DIR = path.resolve(__dirname, "../../../backups/db");

async function findSeoRow(pageType, slug) {
  const result = await pool.query(
    `SELECT p.id AS page_id, s.page_id AS seo_page_id, s.meta_title, s.meta_description
     FROM pages p LEFT JOIN page_seo s ON s.page_id = p.id
     WHERE p.page_type = ? AND p.slug = ? AND p.status = 'published'`,
    [pageType, slug]
  );
  return result.rows[0] || null;
}

async function restore(file) {
  const rows = JSON.parse(fs.readFileSync(file, "utf8"));
  for (const row of rows) {
    await pool.query(
      `UPDATE page_seo SET meta_title = ?, meta_description = ? WHERE page_id = ?`,
      [row.meta_title, row.meta_description, row.page_id]
    );
    console.log(`restored ${row.page_type} ${row.slug}`);
  }
}

async function main() {
  const args = process.argv.slice(2);
  if (args[0] === "--restore") {
    await restore(args[1]);
    return;
  }
  const dryRun = args.includes("--dry-run");
  const before = [];
  const changes = [];

  for (const [pageType, slug, title, description] of UPDATES) {
    const row = await findSeoRow(pageType, slug);
    if (!row) {
      console.log(`skip (not published): ${pageType} ${slug}`);
      continue;
    }
    if (!row.seo_page_id) {
      console.log(`skip (no SEO row, edit in admin): ${pageType} ${slug}`);
      continue;
    }
    const nextTitle = title ?? row.meta_title;
    const nextDescription = description ?? row.meta_description;
    if (row.meta_title === nextTitle && row.meta_description === nextDescription) {
      console.log(`unchanged: ${pageType} ${slug}`);
      continue;
    }
    before.push({ page_type: pageType, slug, page_id: row.page_id, meta_title: row.meta_title, meta_description: row.meta_description });
    changes.push({ page_id: row.page_id, pageType, slug, nextTitle, description: nextDescription, oldTitle: row.meta_title });
  }

  for (const change of changes) {
    const titleNote = change.nextTitle !== change.oldTitle ? ` title: "${change.oldTitle}" -> "${change.nextTitle}"` : "";
    console.log(`${dryRun ? "would update" : "update"}: ${change.pageType} ${change.slug}${titleNote}`);
  }
  if (dryRun || changes.length === 0) return;

  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupFile = path.join(BACKUP_DIR, `seo-metadata-before-${stamp}.json`);
  fs.writeFileSync(backupFile, JSON.stringify(before, null, 2));
  console.log(`old values saved to ${backupFile}`);

  for (const change of changes) {
    await pool.query(
      `UPDATE page_seo SET meta_title = ?, meta_description = ? WHERE page_id = ?`,
      [change.nextTitle, change.description, change.page_id]
    );
  }
  console.log(`updated ${changes.length} pages`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => pool.end?.());
