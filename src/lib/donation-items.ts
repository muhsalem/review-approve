export type FundType = "zakat-review" | "sadaqah";
export type DonationItem = {
  id: string; title: string; outcome: string; price: number | null;
  monthly?: boolean; fund: FundType; proof: string;
};

/** Suggested contribution prices (EGP) — partial contributions, pending cost confirmation. */
export const DONATION_ITEMS: DonationItem[] = [
  { id: "share", title: "سهم كرامة", outcome: "مساهمة صغيرة في أقرب مشروع سكني يحتاج تمويلًا", price: 50, fund: "sadaqah", proof: "تحديث شهري بتقدّم المشروعات" },
  { id: "water", title: "وصلة مياه نظيفة", outcome: "توصيل مياه آمنة داخل منزل أسرة", price: 600, fund: "zakat-review", proof: "صور قبل/بعد للتوصيلة دون وجوه" },
  { id: "power", title: "تأمين كهرباء منزل", outcome: "استبدال توصيلات خطرة بأخرى آمنة", price: 800, fund: "zakat-review", proof: "تقرير فحص فني بعد التنفيذ" },
  { id: "roof", title: "سقف آمن", outcome: "المساهمة في سقف يحمي الأسرة من المطر والانهيار", price: 1200, fund: "zakat-review", proof: "صور مراحل التنفيذ وتاريخ التسليم" },
  { id: "bath", title: "حمام صحي", outcome: "تجهيز حمام بصرف ومياه آمنة", price: 3500, fund: "zakat-review", proof: "صور قبل/بعد ومحضر استلام" },
  { id: "access", title: "تجهيز منزل لذوي الإعاقة", outcome: "منحدرات ومقابض وتوسيع أبواب", price: 5000, fund: "zakat-review", proof: "تقرير ملاءمة السكن قبل/بعد" },
  { id: "full", title: "اكفل ترميم منزل كامل", outcome: "تمويل مشروع كامل أو جزء منه بالمبلغ الذي تختاره", price: null, fund: "zakat-review", proof: "صفحة «أين ذهب تبرعك» للمشروع" },
  { id: "monthly", title: "تبرع شهري", outcome: "دخل ثابت يضمن استمرار الترميمات الطارئة", price: 100, monthly: true, fund: "sadaqah", proof: "تقرير أثر شهري بالبريد" },
];

export const FUND_LABEL: Record<FundType, string> = {
  "zakat-review": "يمكن توجيهه للزكاة بعد المراجعة الشرعية",
  sadaqah: "صدقة / تبرع عام",
};

export function formatEGP(price: number | null, monthly = false) {
  if (price === null) return "مبلغ مفتوح";
  return `${price.toLocaleString("en-US")} جنيه${monthly ? " / شهريًا" : ""}`;
}
