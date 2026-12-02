// Arabic for the shared data the site shows (packages/core stays English, since
// the portal and emails use it). Country names come from Intl; everything else
// is written here. Arabic copy needs a native speaker's review before launch.
import {
  BOARD_HINT,
  BOARD_LABEL,
  COUNTRIES,
  SERVICE_LABEL,
  VISA_DOCUMENTS,
  formatAED,
  formatDay,
  formatRange,
  type EnquiryDetails,
  type LeadStatus,
  type Service,
  type VisaDestination,
  type VisaRegion,
} from "@vizamore/core";
import type { Lang } from "./lang";

const EN_NAME = new Map(COUNTRIES.map((c) => [c.code, c.name]));
let arNames: Intl.DisplayNames | null = null;

/** Country (or "schengen") in the page language. */
export function countryLabel(code: string, lang: Lang): string {
  if (code === "schengen") return lang === "ar" ? "منطقة شنغن" : "Schengen Area";
  if (lang === "en") return EN_NAME.get(code) ?? code;
  try {
    arNames ??= new Intl.DisplayNames(["ar"], { type: "region" });
    return arNames.of(code) ?? EN_NAME.get(code) ?? code;
  } catch {
    return EN_NAME.get(code) ?? code;
  }
}

// ---------------------------------------------------------------- visas

type VisaText = Pick<VisaDestination, "name" | "visaName" | "processing" | "validity" | "entry" | "landmark">;

const SCHENGEN_AR = {
  visaName: "تأشيرة شنغن قصيرة الإقامة (الفئة C)",
  processing: "من 10 إلى 15 يوم عمل",
  validity: "حتى 90 يومًا خلال أي 180 يومًا",
  entry: "دخول لمرة واحدة أو متعدد",
};

const VISA_AR: Record<string, Partial<VisaText>> = {
  schengen: { name: "منطقة شنغن", landmark: "بلدة على بحيرة جبلية في منطقة شنغن", ...SCHENGEN_AR },
  "united-states": { visaName: "تأشيرة زيارة B1/B2", processing: "حسب توفر مواعيد المقابلة", validity: "تصدر غالبًا لعدة سنوات", entry: "دخول متعدد", landmark: "أفق مدينة نيويورك" },
  "united-kingdom": { visaName: "تأشيرة الزائر القياسية", processing: "من 3 إلى 6 أسابيع", validity: "6 أشهر أو سنتان أو 5 أو 10 سنوات", entry: "دخول متعدد", landmark: "قصر وستمنستر وساعة بيغ بن في لندن" },
  canada: { visaName: "تأشيرة الإقامة المؤقتة (زيارة)", processing: "من أسبوعين إلى 4 أسابيع بعد البصمات", validity: "حتى 10 سنوات أو حتى انتهاء الجواز", entry: "دخول لمرة واحدة أو متعدد", landmark: "جبال روكي الكندية" },
  japan: { visaName: "تأشيرة زائر مؤقت", processing: "من 5 إلى 10 أيام عمل", validity: "حتى 90 يومًا لكل إقامة", entry: "دخول لمرة واحدة أو متعدد", landmark: "شارع في كيوتو، اليابان" },
  "south-korea": { visaName: "تأشيرة زيارة قصيرة (C-3) أو K-ETA", processing: "من 5 إلى 10 أيام عمل", validity: "حتى 90 يومًا لكل إقامة", entry: "دخول لمرة واحدة أو متعدد", landmark: "بوابة قصر في سيول" },
  australia: { visaName: "تأشيرة زائر (الفئة 600)", processing: "من أسبوع إلى 4 أسابيع", validity: "حتى 12 شهرًا", entry: "دخول متعدد", landmark: "دار أوبرا سيدني" },
  france: { landmark: "برج إيفل، باريس" },
  italy: { landmark: "قنوات البندقية" },
  spain: { landmark: "كنيسة ساغرادا فاميليا، برشلونة" },
  germany: { landmark: "بوابة براندنبورغ، برلين" },
  netherlands: { landmark: "بيوت القنوات في أمستردام" },
  switzerland: { landmark: "جبل ماترهورن" },
  greece: { landmark: "كالديرا سانتوريني" },
  austria: { landmark: "قصر في فيينا" },
  portugal: { landmark: "برج بيليم، لشبونة" },
  sweden: { landmark: "غاملا ستان، ستوكهولم" },
  norway: { landmark: "مضيق بحري في النرويج" },
  finland: { landmark: "ميناء هلسنكي" },
  denmark: { landmark: "نيهافن، كوبنهاغن" },
  "czech-republic": { landmark: "جسر تشارلز، براغ" },
  iceland: { landmark: "ساحل آيسلندا" },
  belgium: { landmark: "الساحة الكبرى، بروكسل" },
  "new-zealand": { visaName: "تأشيرة زائر أو NZeTA", processing: "من أسبوع إلى 3 أسابيع", validity: "حتى 9 أشهر", entry: "دخول متعدد", landmark: "ميلفورد ساوند" },
  russia: { visaName: "تأشيرة إلكترونية موحدة أو تأشيرة سياحية", processing: "من 4 إلى 7 أيام عمل", validity: "حتى 16 يومًا (التأشيرة الإلكترونية) أو حسب الدعوة", entry: "دخول لمرة واحدة", landmark: "الساحة الحمراء، موسكو" },
  "saudi-arabia-umrah": { name: "السعودية (العمرة)", visaName: "تأشيرة عمرة أو تأشيرة سياحية", processing: "من 3 إلى 7 أيام عمل", validity: "حتى 90 يومًا", entry: "دخول لمرة واحدة أو متعدد", landmark: "المسجد الحرام، مكة المكرمة" },
};

/** A visa destination with its text in the page language. */
export function visaText(v: VisaDestination, lang: Lang): VisaDestination {
  if (lang === "en") return v;
  const ar = VISA_AR[v.slug] ?? {};
  const schengenCountry = v.region === "schengen" && v.slug !== "schengen";
  return {
    ...v,
    name: ar.name ?? (v.countryCode ? countryLabel(v.countryCode, "ar") : v.name),
    visaName: ar.visaName ?? (schengenCountry ? SCHENGEN_AR.visaName : v.visaName),
    processing: ar.processing ?? (schengenCountry ? SCHENGEN_AR.processing : v.processing),
    validity: ar.validity ?? (schengenCountry ? SCHENGEN_AR.validity : v.validity),
    entry: ar.entry ?? (schengenCountry ? SCHENGEN_AR.entry : v.entry),
    landmark: ar.landmark ?? v.landmark,
  };
}

const RESIDENCE = "تأشيرة إقامة أو تصريح إقامة في البلد الذي تتقدم منه (لغير المواطنين)";
const DOCS_AR: Record<VisaRegion, string[]> = {
  schengen: [
    "جواز سفر صالح لثلاثة أشهر على الأقل بعد العودة، وفيه صفحتان فارغتان",
    RESIDENCE,
    "صورتان حديثتان بمواصفات شنغن",
    "حجز طيران ذهابًا وإيابًا",
    "حجوزات فنادق أو خطاب دعوة",
    "تأمين سفر بتغطية طبية لا تقل عن 30,000 يورو",
    "كشوف حساب بنكية لآخر 3 إلى 6 أشهر",
    "شهادة راتب أو خطاب عدم ممانعة من جهة العمل",
  ],
  "north-america": [
    "جواز سفر صالح لستة أشهر على الأقل",
    RESIDENCE,
    "صورة شخصية حديثة",
    "إثبات عمل أو ملكية نشاط تجاري",
    "كشوف حساب بنكية لآخر 3 إلى 6 أشهر",
    "خطة الرحلة وحجوزات الفنادق أو بيانات المضيف",
    "نموذج الطلب الإلكتروني (DS-160 للولايات المتحدة، وIMM 5257 لكندا)",
  ],
  uk: [
    "جواز سفر صالح طوال مدة الإقامة",
    RESIDENCE,
    "كشوف حساب بنكية لآخر 6 أشهر",
    "إثبات السكن في المملكة المتحدة",
    "حجز طيران",
    "خطاب من جهة العمل أو إثبات دخل",
  ],
  asia: [
    "جواز سفر صالح لستة أشهر على الأقل، وفيه صفحات فارغة",
    RESIDENCE,
    "صورة شخصية حديثة",
    "حجز طيران وحجوزات فنادق",
    "كشوف حساب بنكية لآخر 3 أشهر",
    "خطاب من جهة العمل أو مستندات النشاط التجاري",
  ],
  oceania: [
    "جواز سفر صالح لستة أشهر على الأقل",
    RESIDENCE,
    "صورة شخصية حديثة",
    "كشوف حساب بنكية لآخر 3 أشهر",
    "حجز عودة أو مواصلة السفر",
    "إقرارات صحية وإقرار حسن السيرة",
  ],
  gulf: [
    "جواز سفر صالح لستة أشهر على الأقل",
    "تأشيرة إقامة أو هوية وطنية خليجية",
    "صورة حديثة بخلفية بيضاء",
    "شهادات التطعيم عند الحاجة",
    "حجوزات فنادق في مكة المكرمة والمدينة المنورة",
    "حجز طيران ذهابًا وإيابًا",
  ],
  russia: [
    "جواز سفر صالح لستة أشهر على الأقل، وفيه صفحتان فارغتان",
    "صورة حديثة بخلفية بيضاء",
    "حجز طيران ذهابًا وإيابًا",
    "حجز فندق أو قسيمة سياحية",
    "تأمين سفر صالح في روسيا",
    "كشوف حساب بنكية لآخر 3 أشهر",
  ],
};

export const visaDocuments = (region: VisaRegion, lang: Lang) => (lang === "ar" ? DOCS_AR[region] : VISA_DOCUMENTS[region]);

// ---------------------------------------------------------------- services and status

const SERVICE_AR: Record<Service, string> = { visa: "تأشيرة", tour: "رحلة سياحية", flight: "طيران", hotel: "فندق", insurance: "تأمين سفر" };
export const serviceLabel = (s: Service, lang: Lang) => (lang === "ar" ? SERVICE_AR[s] : SERVICE_LABEL[s]);

const BOARD_LABEL_AR: Record<LeadStatus, string> = {
  NEW: "تم الاستلام",
  CONTACTED: "لدى مستشار",
  QUOTED: "عرض سعر أو مستندات",
  IN_PROGRESS: "قيد التنفيذ",
  COMPLETED: "مكتمل",
  CLOSED: "مغلق",
};
const BOARD_HINT_AR: Record<LeadStatus, string> = {
  NEW: "وصلنا طلبك، وسيتصل بك مستشار قريبًا.",
  CONTACTED: "مستشار يعمل على طلبك الآن.",
  QUOTED: "أرسلنا عرض سعر أو قائمة مستندات. راجع بريدك الإلكتروني.",
  IN_PROGRESS: "نعمل على حجزك أو طلبك.",
  COMPLETED: "انتهينا. رحلة سعيدة.",
  CLOSED: "هذا الطلب مغلق. أرسل طلبًا جديدًا متى شئت.",
};
export const boardLabel = (s: LeadStatus, lang: Lang) => (lang === "ar" ? BOARD_LABEL_AR[s] : BOARD_LABEL[s]);
export const boardHint = (s: LeadStatus, lang: Lang) => (lang === "ar" ? BOARD_HINT_AR[s] : BOARD_HINT[s]);

// ---------------------------------------------------------------- numbers and dates

export const MONTHS_AR = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"] as const;

export function nightsLabel(n: number, lang: Lang): string {
  if (lang === "en") return `${n} night${n === 1 ? "" : "s"}`;
  if (n === 1) return "ليلة واحدة";
  if (n === 2) return "ليلتان";
  if (n >= 3 && n <= 10) return `${n} ليالٍ`;
  return `${n} ليلة`;
}

export function formatDayL(date: string, lang: Lang): string {
  if (lang === "en") return formatDay(date);
  const [y, m, d] = date.split("-").map(Number) as [number, number, number];
  return `${d} ${MONTHS_AR[m - 1]} ${y}`;
}

export function formatRangeL(from: string, to: string, lang: Lang): string {
  if (lang === "en") return formatRange(from, to);
  const [y1, m1, d1] = from.split("-").map(Number) as [number, number, number];
  const [y2, m2, d2] = to.split("-").map(Number) as [number, number, number];
  if (y1 === y2 && m1 === m2) return `${d1}–${d2} ${MONTHS_AR[m1 - 1]} ${y1}`;
  if (y1 === y2) return `${d1} ${MONTHS_AR[m1 - 1]} – ${d2} ${MONTHS_AR[m2 - 1]} ${y1}`;
  return `${formatDayL(from, lang)} – ${formatDayL(to, lang)}`;
}

export const formatAEDL = (amount: number, lang: Lang) => (lang === "ar" ? `${amount.toLocaleString("en-US")} درهم` : formatAED(amount));

/** One-line summary of an enquiry in the page language. */
export function summariseEnquiryL(d: EnquiryDetails, lang: Lang): string {
  const c = (x: string) => (x.length === 2 || x === "schengen" ? countryLabel(x, lang) : x);
  const sep = lang === "ar" ? "، " : ", ";
  switch (d.service) {
    case "visa":
      return lang === "ar"
        ? `تأشيرة ${d.purpose === "business" ? "عمل" : "سياحة"} إلى ${c(d.destination)}`
        : `${c(d.destination)} ${d.purpose} visa`;
    case "tour":
      return d.destinations.map(c).join(sep);
    case "flight":
      // The arrow points the way the line is read.
      return `${d.from} ${lang === "ar" ? "←" : "→"} ${d.to}` + (d.tripType === "return" ? (lang === "ar" ? " (ذهاب وعودة)" : " (return)") : "");
    case "hotel":
      return `${d.location}${sep}${nightsLabel(d.nights, lang)}`;
    case "insurance":
      return d.countries.map(c).join(sep);
  }
}

// ---------------------------------------------------------------- messages from the server

const MESSAGES_AR: Record<string, string> = {
  "Attach your CV as a PDF.": "أرفق سيرتك الذاتية بصيغة PDF.",
  "Check the number. It doesn't look right for that country.": "تحقق من الرقم، فهو لا يبدو صحيحًا لهذه الدولة.",
  "Check the phone number.": "تحقق من رقم الهاتف.",
  "Enter a valid email address.": "أدخل بريدًا إلكترونيًا صحيحًا.",
  "Enter the phone number you gave us.": "أدخل رقم الهاتف الذي أعطيتنا إياه.",
  "Enter the reference as it appears in your email, like VZ-26-00042.": "أدخل الرقم المرجعي كما يظهر في بريدك، مثل VZ-26-00042.",
  "Enter your full name.": "أدخل اسمك الكامل.",
  "Pick a country code.": "اختر رمز الدولة.",
  "Pick your nationality.": "اختر جنسيتك.",
  "Sign in again.": "سجّل الدخول مرة أخرى.",
  "That code didn't work. Send a new one.": "الرمز غير صحيح. اطلب رمزًا جديدًا.",
  "That code has expired. Send a new one.": "انتهت صلاحية الرمز. اطلب رمزًا جديدًا.",
  "That file isn't a PDF. Save your CV as PDF and try again.": "هذا الملف ليس PDF. احفظ سيرتك الذاتية بصيغة PDF وحاول مرة أخرى.",
  "That phone number doesn't look right for the country picked.": "رقم الهاتف لا يبدو صحيحًا للدولة المختارة.",
  "The CV must be 5 MB or smaller.": "يجب ألا يزيد حجم السيرة الذاتية على 5 ميغابايت.",
  "Too many codes requested. Try again later.": "طلبت رموزًا كثيرة. حاول لاحقًا.",
  "Too many wrong codes. Send a new one.": "أدخلت رموزًا خاطئة كثيرة. اطلب رمزًا جديدًا.",
  "Pick up to 10 destinations.": "اختر 10 وجهات كحد أقصى.",
  "That number looks too long.": "الرقم يبدو أطول من اللازم.",
  "Up to 90 nights.": "حتى 90 ليلة.",
  "At least one night.": "ليلة واحدة على الأقل.",
  "Pick at least one country.": "اختر دولة واحدة على الأقل.",
  "Pick at least one destination.": "اختر وجهة واحدة على الأقل.",
  "Tell us where.": "أخبرنا إلى أين.",
  "Enter your phone number.": "أدخل رقم هاتفك.",
  "Check-out must be after check-in.": "يجب أن يكون تاريخ المغادرة بعد تاريخ الوصول.",
  "From and To are the same.": "نقطة الانطلاق والوجهة متطابقتان.",
  "Nights don't match the dates.": "عدد الليالي لا يطابق التواريخ.",
  "No match. In the review build, tracking finds enquiries sent from this browser: send one from the home page first.":
    "لا توجد نتيجة. في نسخة المراجعة، تجد المتابعة الطلبات المرسلة من هذا المتصفح فقط: أرسل طلبًا من الصفحة الرئيسية أولًا.",
  "Pick a date from today onwards.": "اختر تاريخًا من اليوم فصاعدًا.",
  "Pick a date.": "اختر تاريخًا.",
  "Pick a destination.": "اختر وجهة.",
  "Pick a return date.": "اختر تاريخ العودة.",
  "Return is before departure.": "تاريخ العودة قبل تاريخ الذهاب.",
  "Something went wrong. Please try again.": "حدث خطأ. حاول مرة أخرى.",
  "Start again with your email.": "ابدأ من جديد ببريدك الإلكتروني.",
  "Start again.": "ابدأ من جديد.",
  "The end date is before the start date.": "تاريخ النهاية قبل تاريخ البداية.",
  "This conversation isn't available. Sign in again or reopen your tracking link.": "هذه المحادثة غير متاحة. سجّل الدخول مجددًا أو افتح رابط المتابعة مرة أخرى.",
  "This role is no longer open.": "هذه الوظيفة لم تعد متاحة.",
  "Too many applications from this connection. Try again later.": "طلبات كثيرة من هذا الاتصال. حاول لاحقًا.",
  "We already have several enquiries from this number. A consultant will call you shortly.": "لدينا عدة طلبات من هذا الرقم بالفعل. سيتصل بك مستشار قريبًا.",
  "We couldn't find an enquiry with that reference and phone number. Check both and try again.": "لم نجد طلبًا بهذا الرقم المرجعي ورقم الهاتف. تحقق منهما وحاول مرة أخرى.",
  "Write a message or attach a file.": "اكتب رسالة أو أرفق ملفًا.",
  "You're sending a lot at once. Try again in a few minutes.": "ترسل الكثير دفعة واحدة. حاول بعد بضع دقائق.",
};
const PATTERNS_AR: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/^In the review build the code is always (\d+)\.$/, (m) => `في نسخة المراجعة، الرمز دائمًا ${m[1]}.`],
  [/^Too many enquiries from this connection\. Try again in (\d+) minutes, or call us\.$/, (m) => `طلبات كثيرة من هذا الاتصال. حاول بعد ${m[1]} دقيقة أو اتصل بنا.`],
  [/^Too many tries\. Try again in (\d+) minutes\.$/, (m) => `محاولات كثيرة. حاول بعد ${m[1]} دقيقة.`],
  [/^You can ask for another code in (\d+) seconds\.$/, (m) => `يمكنك طلب رمز آخر بعد ${m[1]} ثانية.`],
];

/** A message from a schema or server action, in the page language. */
export function msg(text: string, lang: Lang): string {
  if (lang === "en" || !text) return text;
  if (MESSAGES_AR[text]) return MESSAGES_AR[text];
  for (const [re, f] of PATTERNS_AR) {
    const m = text.match(re);
    if (m) return f(m);
  }
  return text;
}

// ---------------------------------------------------------------- tour categories

const CATEGORY_AR: Record<string, string> = {
  all: "الكل",
  adventure: "مغامرة",
  beach: "شواطئ",
  city: "مدن",
  family: "عائلية",
  honeymoon: "شهر العسل",
  culture: "ثقافة",
  nature: "طبيعة",
};
/** Tour category (stored in English) in the page language. */
export function categoryLabel(cat: string, lang: Lang): string {
  if (lang === "ar") return CATEGORY_AR[cat.toLowerCase()] ?? cat;
  return cat;
}
