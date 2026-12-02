import { englishUiText, type UiText } from "@vizamore/ui";
import { MONTHS_AR, nightsLabel } from "./data";
import type { Lang } from "./lang";

const arabicUiText: UiText = {
  close: "إغلاق",
  search: "بحث",
  clearSearch: "مسح البحث",
  selected: "المختار",
  remove: "إزالة",
  removeFile: (name) => `إزالة ${name}`,
  noMatches: "لا نتائج. جرّب كتابة أخرى.",
  done: "تم",
  phoneNumber: "رقم الهاتف",
  countryCode: "رمز الدولة",
  countryOrCode: "الدولة أو الرمز",
  searchCountries: "ابحث عن دولة",
  addDates: "أضف التواريخ",
  addDate: "أضف تاريخًا",
  pickRange: "اختر اليوم الأول، ثم اليوم الأخير.",
  months: MONTHS_AR,
  nights: (n) => nightsLabel(n, "ar"),
  messages: "الرسائل",
  writeToConsultant: "اكتب إلى مستشارك…",
  writeToCustomer: "اكتب إلى العميل…",
  writeOrAttach: "اكتب رسالة أو أرفق ملفًا.",
  attachUpTo: (n) => `أرفق ${n} ملفات كحد أقصى في كل مرة.`,
  message: "رسالة",
  filesToSend: "ملفات للإرسال",
  attachFiles: "أرفق ملفات",
  send: "إرسال",
  you: "أنت",
  customer: "العميل",
};

export const uiText = (lang: Lang): UiText => (lang === "ar" ? arabicUiText : englishUiText);
