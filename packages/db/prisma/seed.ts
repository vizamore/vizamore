// Seeds the Vizamore database.
//
//   npm run db:seed                 roles, departments, webmail defaults, sample tour packages
//   SEED_DEMO=1 npm run db:seed     + demo staff, leads, customers, careers and mailboxes (development)
//
// Demo staff all use the password in DEMO_PASSWORD below and only exist when
// SEED_DEMO=1 outside production. Sample packages are flagged isSample so the
// portal reminds marketing to replace them before launch.

import { config } from "dotenv";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

config({ path: resolve(import.meta.dirname, "../../../.env"), quiet: true });

const DEMO_PASSWORD = "Vizamore-dev-2026";

const { prisma } = await import("../src/index");
const { SYSTEM_ROLES, WEBMAIL_DEFAULTS, DEFAULT_SIGNATURE_TEMPLATE, summariseEnquiry, enquiryDestination, enquiryDates, formatLeadRef, renderSignature } =
  await import("@vizamore/core");
const { packages: hbPackages } = await import("./seed-data/holidaybud/packages");
const { destinations: hbDestinations } = await import("./seed-data/holidaybud/destinations");
const blur: Record<string, string> = JSON.parse(readFileSync(resolve(import.meta.dirname, "seed-data/blur.json"), "utf8"));

const demo = process.env.SEED_DEMO === "1";
if (demo && process.env.NODE_ENV === "production") throw new Error("SEED_DEMO is for development only.");

// ---------------------------------------------------------------- roles
for (const r of SYSTEM_ROLES) {
  await prisma.role.upsert({
    where: { key: r.key },
    create: { key: r.key, name: r.name, description: r.description, permissions: r.permissions, system: true },
    update: { name: r.name, description: r.description, permissions: r.permissions, system: true },
  });
}
console.log(`roles: ${SYSTEM_ROLES.length}`);

// ---------------------------------------------------------------- departments and teams
const DEPARTMENTS: { name: string; teams: string[] }[] = [
  { name: "Management", teams: [] },
  { name: "Sales", teams: ["Visa desk", "Holidays desk"] },
  { name: "Operations", teams: ["Visa processing", "Ticketing"] },
  { name: "Marketing", teams: [] },
  { name: "Human Resources", teams: [] },
  { name: "Finance", teams: [] },
];
const deptIds: Record<string, string> = {};
const teamIds: Record<string, string> = {};
for (const d of DEPARTMENTS) {
  const dept = await prisma.department.upsert({ where: { name: d.name }, create: { name: d.name }, update: {} });
  deptIds[d.name] = dept.id;
  for (const t of d.teams) {
    const team = await prisma.team.upsert({
      where: { departmentId_name: { departmentId: dept.id, name: t } },
      create: { name: t, departmentId: dept.id },
      update: {},
    });
    teamIds[t] = team.id;
  }
}
console.log(`departments: ${DEPARTMENTS.length}`);

// ---------------------------------------------------------------- webmail org defaults
await prisma.webmailSetting.upsert({
  where: { username: "*" },
  create: { username: "*", settings: WEBMAIL_DEFAULTS, lockedKeys: ["timezone"], signatureTemplate: DEFAULT_SIGNATURE_TEMPLATE },
  update: {},
});

// ---------------------------------------------------------------- tour packages (samples from HolidayBud)
const COUNTRY_BY_DEST: Record<string, string[]> = {
  armenia: ["AM"], australia: ["AU"], bali: ["ID"], georgia: ["GE"], japan: ["JP"], "new-zealand": ["NZ"],
  norway: ["NO"], russia: ["RU"], schengen: ["FR", "IT", "CH"], "south-korea": ["KR"], switzerland: ["CH"],
  thailand: ["TH"], uk: ["GB"], usa: ["US"], zanzibar: ["TZ"],
};
const CATEGORY_LABEL: Record<string, string> = {
  beach: "Beach", adventure: "Adventure", honeymoon: "Honeymoon", family: "Family", city: "City breaks",
};
let order = 0;
for (const p of hbPackages) {
  const dest = hbDestinations.find((d) => d.slug === p.destinationSlug);
  const gallery = dest ? [dest.heroImage, ...dest.gallery].filter((g) => g !== p.image) : [];
  const data = {
    title: p.title,
    summary: p.summary,
    body: dest ? dest.blurb.replace(/ — /g, ", ").replace(/—/g, ", ") : "",
    destinations: [dest?.name ?? p.destinationSlug],
    countryCodes: COUNTRY_BY_DEST[p.destinationSlug] ?? [],
    category: CATEGORY_LABEL[p.category] ?? p.category,
    nights: p.nights,
    days: p.days,
    priceFrom: p.priceFromAED,
    currency: "AED",
    priceNote: "Per person, twin sharing, from Dubai. Sample price.",
    heroImage: p.image,
    heroBlur: blur[p.image] ?? null,
    gallery,
    inclusions: p.inclusions,
    exclusions: p.exclusions,
    itinerary: p.itinerary,
    featured: !!p.featured,
    sortOrder: order++,
    status: "PUBLISHED" as const,
    isSample: true,
    publishedAt: new Date(),
  };
  await prisma.tourPackage.upsert({ where: { slug: p.slug }, create: { slug: p.slug, ...data }, update: {} });
}
console.log(`tour packages: ${hbPackages.length} (samples)`);

if (!demo) {
  console.log("done. Create the first superadmin with: npm run admin:create -- --email you@vizamore.com --name \"Your Name\"");
  await prisma.$disconnect();
  process.exit(0);
}

// ================================================================ demo data (development)
const { hashPassword } = await import("@vizamore/auth/crypto");
const passwordHash = await hashPassword(DEMO_PASSWORD);
const roleId = async (key: string) => (await prisma.role.findUniqueOrThrow({ where: { key } })).id;

type DemoPerson = { name: string; email: string; title: string; role: string; dept: string; team?: string };
const PEOPLE: DemoPerson[] = [
  { name: "Sara Haddad", email: "superadmin@vizamore.com", title: "Managing Director", role: "superadmin", dept: "Management" },
  { name: "Omar Khalil", email: "admin@vizamore.com", title: "Office Manager", role: "admin", dept: "Management" },
  { name: "Priya Menon", email: "saleshead@vizamore.com", title: "Head of Sales", role: "sales_head", dept: "Sales" },
  { name: "Daniel Okafor", email: "lead.visa@vizamore.com", title: "Team Lead, Visa desk", role: "team_lead", dept: "Sales", team: "Visa desk" },
  { name: "Aisha Rahman", email: "aisha@vizamore.com", title: "Visa Consultant", role: "sales", dept: "Sales", team: "Visa desk" },
  { name: "Rohan Pillai", email: "rohan@vizamore.com", title: "Visa Consultant", role: "sales", dept: "Sales", team: "Visa desk" },
  { name: "Lina Farouk", email: "lead.holidays@vizamore.com", title: "Team Lead, Holidays desk", role: "team_lead", dept: "Sales", team: "Holidays desk" },
  { name: "Marco Silva", email: "marco@vizamore.com", title: "Holiday Consultant", role: "sales", dept: "Sales", team: "Holidays desk" },
  { name: "Hana Yusuf", email: "ops@vizamore.com", title: "Visa Processing Officer", role: "operations", dept: "Operations", team: "Visa processing" },
  { name: "Grace Thomas", email: "hr@vizamore.com", title: "HR Manager", role: "hr", dept: "Human Resources" },
  { name: "Yousef Al Amiri", email: "marketing@vizamore.com", title: "Marketing Executive", role: "marketing", dept: "Marketing" },
];
const ids: Record<string, string> = {};
for (const p of PEOPLE) {
  const e = await prisma.employee.upsert({
    where: { email: p.email },
    create: {
      name: p.name, email: p.email, title: p.title, phone: "+971 4 000 0000",
      departmentId: deptIds[p.dept], teamId: p.team ? teamIds[p.team] : null,
      portalAccess: true, roleId: await roleId(p.role), passwordHash, mustChangePassword: false,
      joinedAt: new Date("2024-01-15"), mailboxAddress: p.email,
    },
    update: { passwordHash, portalAccess: true, mustChangePassword: false },
  });
  ids[p.email] = e.id;
}
await prisma.team.update({ where: { id: teamIds["Visa desk"]! }, data: { leadId: ids["lead.visa@vizamore.com"] } });
await prisma.team.update({ where: { id: teamIds["Holidays desk"]! }, data: { leadId: ids["lead.holidays@vizamore.com"] } });
await prisma.department.update({ where: { id: deptIds["Sales"]! }, data: { headId: ids["saleshead@vizamore.com"] } });
console.log(`demo staff: ${PEOPLE.length} (password ${DEMO_PASSWORD})`);

// ---------------------------------------------------------------- demo customer and leads
const customer = await prisma.customer.upsert({
  where: { email: "traveller@example.com" },
  create: { email: "traveller@example.com", name: "Noor Saleh", nationality: "JO", phoneE164: "+971501234567", emailVerifiedAt: new Date() },
  update: {},
});

const existing = await prisma.lead.count();
if (existing === 0) {
  const d = (offset: number) => {
    const t = new Date();
    t.setUTCDate(t.getUTCDate() + offset);
    return t.toISOString().slice(0, 10);
  };
  const LEADS = [
    { details: { service: "visa", destination: "schengen", purpose: "tourist" }, status: "NEW", team: "Visa desk", who: null, customer: true, ago: 0.1 },
    { details: { service: "visa", destination: "GB", purpose: "business" }, status: "CONTACTED", team: "Visa desk", who: "aisha@vizamore.com", ago: 1 },
    { details: { service: "visa", destination: "US", purpose: "tourist" }, status: "QUOTED", team: "Visa desk", who: "rohan@vizamore.com", ago: 3 },
    { details: { service: "visa", destination: "JP", purpose: "tourist" }, status: "IN_PROGRESS", team: "Visa desk", who: "aisha@vizamore.com", customer: true, ago: 6 },
    { details: { service: "visa", destination: "CA", purpose: "tourist" }, status: "NEW", team: null, who: null, ago: 0.3 },
    { details: { service: "visa", destination: "KR", purpose: "business" }, status: "COMPLETED", team: "Visa desk", who: "rohan@vizamore.com", ago: 20 },
    { details: { service: "visa", destination: "AU", purpose: "tourist" }, status: "CLOSED", team: "Visa desk", who: "aisha@vizamore.com", ago: 15 },
    { details: { service: "tour", destinations: ["GE"], dateFrom: d(40), dateTo: d(45) }, status: "NEW", team: "Holidays desk", who: null, ago: 0.05 },
    { details: { service: "tour", destinations: ["TH", "ID"], dateFrom: d(60), dateTo: d(72) }, status: "CONTACTED", team: "Holidays desk", who: "marco@vizamore.com", ago: 2 },
    { details: { service: "tour", destinations: ["CH", "IT"], dateFrom: d(90), dateTo: d(100) }, status: "QUOTED", team: "Holidays desk", who: "marco@vizamore.com", customer: true, ago: 4 },
    { details: { service: "flight", tripType: "return", from: "Dubai (DXB)", to: "London (LHR)", departDate: d(14), returnDate: d(28) }, status: "NEW", team: null, who: null, ago: 0.6 },
    { details: { service: "flight", tripType: "oneway", from: "Dubai (DXB)", to: "Mumbai (BOM)", departDate: d(5) }, status: "COMPLETED", team: "Holidays desk", who: "marco@vizamore.com", ago: 9 },
    { details: { service: "hotel", location: "Tbilisi", checkIn: d(40), checkOut: d(44), nights: 4 }, status: "CONTACTED", team: "Holidays desk", who: "lead.holidays@vizamore.com", ago: 1.5 },
    { details: { service: "insurance", countries: ["schengen"], dateFrom: d(30), dateTo: d(44) }, status: "NEW", team: null, who: null, ago: 0.9 },
    { details: { service: "insurance", countries: ["US"], dateFrom: d(20), dateTo: d(35) }, status: "IN_PROGRESS", team: "Visa desk", who: "rohan@vizamore.com", ago: 5 },
  ] as const;

  let seq = 1;
  for (const l of LEADS) {
    const details = l.details as unknown as Parameters<typeof summariseEnquiry>[0];
    const dates = enquiryDates(details);
    const createdAt = new Date(Date.now() - l.ago * 86_400_000);
    const lead = await prisma.lead.create({
      data: {
        ref: formatLeadRef(createdAt.getUTCFullYear(), seq++),
        service: details.service,
        status: l.status,
        details: details as object,
        summary: summariseEnquiry(details),
        destination: enquiryDestination(details),
        travelFrom: dates.from ?? null,
        travelTo: dates.to ?? null,
        phoneE164: "+97150" + String(1000000 + seq * 7919).slice(0, 7),
        phoneCountry: "AE",
        source: "home",
        teamId: l.team ? teamIds[l.team] : null,
        assignedToId: l.who ? ids[l.who] : null,
        customerId: "customer" in l && l.customer ? customer.id : null,
        firstContactAt: l.status === "NEW" ? null : new Date(createdAt.getTime() + 3600_000),
        closedAt: l.status === "COMPLETED" || l.status === "CLOSED" ? new Date() : null,
        createdAt,
      },
    });
    await prisma.leadEvent.create({ data: { leadId: lead.id, type: "CREATED", body: "Enquiry sent from the website", createdAt } });
    if (l.who) {
      await prisma.leadEvent.create({
        data: { leadId: lead.id, type: "ASSIGNED", actorId: ids["saleshead@vizamore.com"], data: { to: ids[l.who] }, createdAt: new Date(createdAt.getTime() + 1800_000) },
      });
    }
    if (l.status !== "NEW") {
      await prisma.leadEvent.create({
        data: {
          leadId: lead.id, type: "CUSTOMER_UPDATE", actorId: l.who ? ids[l.who] : null, visibleToCustomer: true,
          body: "Thanks for your enquiry. I've called you and emailed the document list.",
          data: { status: l.status }, createdAt: new Date(createdAt.getTime() + 3600_000),
        },
      });
    }
  }
  await prisma.counter.upsert({ where: { name: `lead-ref-${new Date().getUTCFullYear()}` }, create: { name: `lead-ref-${new Date().getUTCFullYear()}`, value: seq }, update: { value: seq } });
  console.log(`demo leads: ${LEADS.length}`);
}

// ---------------------------------------------------------------- demo contact details, tracking links, conversations
// Runs on every seed but only fills gaps, so it is safe on a database that already has demo leads.
{
  const { uploadDir } = await import("@vizamore/mail/paths");
  const { mkdirSync, writeFileSync } = await import("node:fs");
  const { randomBytes } = await import("node:crypto");

  /** A tiny one-page PDF with a line of text, so demo files open in a viewer. */
  const pdf = (title: string) => {
    const text = title.replace(/[()\\]/g, "");
    const stream = `BT /F1 20 Tf 72 720 Td (${text}) Tj ET`;
    const objs = [
      "<< /Type /Catalog /Pages 2 0 R >>",
      "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
      "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
      `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    ];
    let body = "%PDF-1.4\n";
    const offsets: number[] = [];
    objs.forEach((o, i) => {
      offsets.push(body.length);
      body += `${i + 1} 0 obj\n${o}\nendobj\n`;
    });
    const xref = body.length;
    body += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("");
    body += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
    return Buffer.from(body, "latin1");
  };
  const storeDemoFile = (fileName: string, title: string) => {
    const dir = resolve(uploadDir(), "messages", "demo");
    mkdirSync(dir, { recursive: true });
    const stored = `${randomBytes(8).toString("hex")}.pdf`;
    const buf = pdf(title);
    writeFileSync(resolve(dir, stored), buf);
    return { fileName, mime: "application/pdf", size: buf.length, storagePath: `messages/demo/${stored}` };
  };

  const CONTACTS = [
    { name: "Fatima Al Zarooni", email: "fatima@example.com", nationality: "AE" },
    { name: "Rahul Verma", email: "rahul@example.com", nationality: "IN" },
    { name: "Elena Petrova", email: "elena@example.com", nationality: "RU" },
    { name: "Joseph Mensah", email: "joseph@example.com", nationality: "GH" },
    { name: "Maria Santos", email: "maria@example.com", nationality: "PH" },
    { name: "Ahmed Khan", email: "ahmed@example.com", nationality: "PK" },
  ];
  const demoLeads = await prisma.lead.findMany({
    where: { source: "home" },
    orderBy: { createdAt: "asc" },
    include: { assignedTo: { select: { id: true, name: true } }, _count: { select: { messages: true } } },
  });
  let contactsAdded = 0;
  let threads = 0;
  let ci = 0;
  for (const lead of demoLeads) {
    // Contact details and a tracking link on leads without an account
    if (!lead.customerId && !lead.contactEmail && lead.status !== "NEW") {
      const c = CONTACTS[ci++ % CONTACTS.length]!;
      await prisma.lead.update({
        where: { id: lead.id },
        data: { contactName: c.name, contactEmail: c.email, contactNationality: c.nationality, trackToken: lead.trackToken ?? randomBytes(18).toString("base64url") },
      });
      contactsAdded++;
    }
    // A short conversation on worked leads that have none yet
    if (lead._count.messages === 0 && lead.assignedTo && ["CONTACTED", "QUOTED", "IN_PROGRESS"].includes(lead.status)) {
      const t0 = lead.createdAt.getTime() + 2 * 3600_000;
      const first = lead.assignedTo.name.split(" ")[0];
      await prisma.message.create({
        data: {
          leadId: lead.id, customerId: lead.customerId, author: "STAFF", staffId: lead.assignedTo.id, createdAt: new Date(t0), readByStaffAt: new Date(t0), readByCustomerAt: new Date(t0 + 600_000),
          body: `Hi, ${first} here from Vizamore. I've attached the document checklist for your trip. Send me clear copies of each item when you have them.`,
          attachments: { create: [storeDemoFile("Document checklist.pdf", `Document checklist for ${lead.summary}`)] },
        },
      });
      await prisma.message.create({
        data: {
          leadId: lead.id, customerId: lead.customerId, author: "CUSTOMER", createdAt: new Date(t0 + 3 * 3600_000), readByCustomerAt: new Date(t0 + 3 * 3600_000),
          readByStaffAt: lead.status === "IN_PROGRESS" ? null : new Date(t0 + 4 * 3600_000),
          body: "Thanks! Here is my passport copy. I'll send the bank statement tomorrow.",
          attachments: { create: [storeDemoFile("Passport copy.pdf", "Passport copy (demo file)")] },
        },
      });
      threads++;
    }
  }
  // Profile conversation for the demo customer
  const hasProfile = await prisma.message.count({ where: { customerId: customer.id, leadId: null } });
  if (!hasProfile) {
    const aisha = ids["aisha@vizamore.com"];
    await prisma.message.create({ data: { customerId: customer.id, author: "CUSTOMER", body: "Hello, can you keep my Emirates ID copy on file for future visa applications?", createdAt: new Date(Date.now() - 2 * 86_400_000), readByCustomerAt: new Date(), readByStaffAt: new Date(),
      attachments: { create: [storeDemoFile("Emirates ID copy.pdf", "Emirates ID copy (demo file)")] } } });
    await prisma.message.create({ data: { customerId: customer.id, author: "STAFF", staffId: aisha, body: "Of course, Noor. It's saved on your profile and we'll use it for your next application.", createdAt: new Date(Date.now() - 2 * 86_400_000 + 3600_000), readByStaffAt: new Date(), readByCustomerAt: null } });
  }
  console.log(`demo contacts: ${contactsAdded} added, conversations: ${threads} added${hasProfile ? "" : ", profile thread added"}`);
}

// ---------------------------------------------------------------- demo careers
const POSTINGS = [
  {
    slug: "visa-consultant", title: "Visa Consultant", dept: "Sales", employmentType: "Full-time", workMode: "On-site",
    summary: "Guide travellers through Schengen, UK, US and Asia visa applications, from first call to approval.",
    body: "## What you'll do\n\n- Call new enquiries back the same day and explain what each visa needs\n- Check documents line by line before anything goes to an embassy or visa centre\n- Book appointments and keep customers updated in the portal\n\n## What you bring\n\n- Two or more years in visa processing or travel sales in the UAE\n- Clear spoken and written English; Arabic, Hindi or Urdu is a plus\n- Patience with paperwork and with people",
  },
  {
    slug: "holiday-sales-consultant", title: "Holiday Sales Consultant", dept: "Sales", employmentType: "Full-time", workMode: "On-site",
    summary: "Turn holiday enquiries into trips: flights, hotels, transfers and tours, quoted and booked end to end.",
    body: "## What you'll do\n\n- Build itineraries and quotes for tours, flights and hotels\n- Work with suppliers on rates and availability\n- Follow every booking through to the customer's return\n\n## What you bring\n\n- Experience with a GDS or airline booking tools\n- A good sense of what a trip should feel like, not only what it costs",
  },
];
for (const p of POSTINGS) {
  await prisma.careerPosting.upsert({
    where: { slug: p.slug },
    create: {
      slug: p.slug, title: p.title, departmentId: deptIds[p.dept], employmentType: p.employmentType, workMode: p.workMode,
      summary: p.summary, body: p.body, status: "OPEN", publishedAt: new Date(),
    },
    update: {},
  });
}
console.log(`demo postings: ${POSTINGS.length}`);

// ---------------------------------------------------------------- demo job applications
{
  const has = await prisma.jobApplication.count();
  if (!has) {
    const { uploadDir } = await import("@vizamore/mail/paths");
    const { mkdirSync, copyFileSync, readdirSync } = await import("node:fs");
    const posting = await prisma.careerPosting.findUnique({ where: { slug: "visa-consultant" } });
    const demoDir = resolve(uploadDir(), "messages", "demo");
    const sample = readdirSync(demoDir).find((n) => n.endsWith(".pdf"));
    if (posting && sample) {
      mkdirSync(resolve(uploadDir(), "cv"), { recursive: true });
      const APPLICANTS = [
        { name: "Layla Hassan", email: "layla.applicant@example.com", phoneE164: "+971502223344", coverNote: "Four years at a Dubai visa centre, Schengen and UK files mostly. Arabic and English.", status: "NEW" as const },
        { name: "Arjun Nair", email: "arjun.applicant@example.com", phoneE164: "+971554445566", coverNote: "Travel sales in Sharjah for three years; keen to move into visas.", status: "REVIEWING" as const },
      ];
      for (const a of APPLICANTS) {
        const cv = `cv/demo-${a.email.split("@")[0]}.pdf`;
        copyFileSync(resolve(demoDir, sample), resolve(uploadDir(), cv));
        await prisma.jobApplication.create({ data: { postingId: posting.id, name: a.name, email: a.email, phoneE164: a.phoneE164, coverNote: a.coverNote, cvPath: cv, status: a.status } });
      }
      console.log(`demo applications: ${APPLICANTS.length}`);
    }
  }
}

// ---------------------------------------------------------------- demo mailboxes (vmail fixture)
try {
  const mail = await import("@vizamore/mail/iredmail");
  await mail.ensureVmailFixture(readFileSync(resolve(import.meta.dirname, "../../mail/sql/iredmail-vmail-fixture.sql"), "utf8"));
  const existingBoxes = new Set((await mail.listMailboxes()).map((m) => m.username));
  for (const p of PEOPLE.slice(0, 6)) {
    if (existingBoxes.has(p.email)) continue;
    await mail.createMailbox({ local: p.email.split("@")[0]!, name: p.name, password: DEMO_PASSWORD });
  }
  for (const p of PEOPLE.slice(0, 6)) {
    await prisma.webmailSetting.upsert({
      where: { username: p.email },
      create: { username: p.email, identityName: p.name, identitySignature: renderSignature(DEFAULT_SIGNATURE_TEMPLATE, { name: p.name, title: p.title, phone: "+971 4 000 0000" }) },
      update: {},
    });
  }
  await mail.closeVmail();
  console.log("demo mailboxes: ok (vmail fixture)");
} catch (e) {
  console.warn("vmail fixture skipped:", (e as Error).message);
}

console.log("done.");
await prisma.$disconnect();
