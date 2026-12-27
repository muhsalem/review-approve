export type FundType = "zakat-review" | "sadaqah" | "sadaqah-jariyah" | "waqf";
export type DonationItem = {
  id: string;
  title: string;
  outcome: string;
  price: number | null;
  /** التكلفة الهندسية الإجمالية التقديرية للبند كاملاً بالجنيه المصري (تسعير ديسمبر 2026) */
  estimatedFullCostEGP?: number | null;
  /** يوضّح للمتبرع ما إذا كان المبلغ المعروض قيمة سهم مساهمة جزئية أم تكلفة مفتوحة */
  isPartialShare?: boolean;
  monthly?: boolean;
  fund: FundType;
  proof: string;
};

/** أسعار أسهم المساهمة المقترحة بالجنيه المصري — مع الإفصاح الصريح عن التكلفة الهندسية الكاملة للبند (ديسمبر 2026). */
export const DONATION_ITEMS: DonationItem[] = [
  {
    id: "share",
    title: "سهم كرامة",
    outcome: "مساهمة مرنة في صندوق التكميل العام لاستكمال أقرب حالة سكنية حرجة",
    price: 50,
    isPartialShare: true,
    fund: "sadaqah",
    proof: "تحديث شهري بتقدّم المشروعات وسجل التخصيص العلني",
  },
  {
    id: "water",
    title: "سهم في وصلة مياه نظيفة",
    outcome: "المساهمة في توصيل مياه شرب آمنة بمواسير PPR معتمدة داخل منزل أسرة",
    price: 600,
    estimatedFullCostEGP: 12000,
    isPartialShare: true,
    fund: "sadaqah-jariyah",
    proof: "صور قبل/بعد للتوصيلة دون وجوه وفاتورة المورد",
  },
  {
    id: "power",
    title: "سهم في تأمين كهرباء منزل",
    outcome: "استبدال التوصيلات الخطرة بأسلاك نحاسية ولوحة قواطع بقاطع تسريب أرضي (RCD 30mA)",
    price: 800,
    estimatedFullCostEGP: 8500,
    isPartialShare: true,
    fund: "zakat-review",
    proof: "تقرير فحص فني للوحة الكهرباء بعد التنفيذ",
  },
  {
    id: "roof",
    title: "سهم في سقف آمن معزول",
    outcome: "المساهمة في إحلال سقف آيل للسقوط بسقف متين مزوّد بعزل مائي وحراري",
    price: 1200,
    estimatedFullCostEGP: 48000,
    isPartialShare: true,
    fund: "zakat-review",
    proof: "تقرير مهندس استشاري وصور مراحل التنفيذ وتاريخ التسليم",
  },
  {
    id: "bath",
    title: "سهم في حمام صحي مستور",
    outcome: "المساهمة في إنشاء أو تأهيل دورة مياه بصرف آمن وعزل مائي يحفظ كرامة الأسرة",
    price: 3500,
    estimatedFullCostEGP: 26000,
    isPartialShare: true,
    fund: "zakat-review",
    proof: "صور العناصر المعمارية قبل/بعد ومحضر استلام",
  },
  {
    id: "access",
    title: "سهم في تجهيز منزل لذوي الإعاقة (مَأوَى مُتاح)",
    outcome: "منحدر دخول ومقابض استناد وتوسيع أبواب وأرضيات مانعة للانزلاق لكبار السن وذوي الإعاقة",
    price: 5000,
    estimatedFullCostEGP: 42000,
    isPartialShare: true,
    fund: "zakat-review",
    proof: "تقرير ملاءمة السكن وفق كود الإتاحة قبل/بعد",
  },
  {
    id: "full",
    title: "اكفل ترميم منزل كامل",
    outcome: "تمويل مشروع ترميم شامل لأسرة (أو المساهمة بالمبلغ الذي تختاره)",
    price: null,
    estimatedFullCostEGP: 125000,
    isPartialShare: false,
    fund: "zakat-review",
    proof: "صفحة «أين تذهب تبرعاتك» وتقرير استلام هندسي متكامل",
  },
  {
    id: "monthly",
    title: "استقطاع شهري للاستقرار والطوارئ",
    outcome: "رافد منتظم يموّل صندوق الإيواء الطارئ (72 ساعة) والصيانة الوقائية خارج المواسم",
    price: 100,
    monthly: true,
    isPartialShare: true,
    fund: "sadaqah",
    proof: "تقرير أثر شهري مجمّع بالبريد الإلكتروني",
  },
];

export const FUND_LABEL: Record<FundType, string> = {
  "zakat-review": "يصلح للزكاة لمنازل الفقراء المملوكة (بتوكيل ترميم) أو صدقة",
  sadaqah: "صدقة عامة / تبرع مرن",
  "sadaqah-jariyah": "صدقة جارية معمرة",
  waqf: "وقف للصيانة والاستدامة",
};

export function formatEGP(price: number | null, monthly = false) {
  if (price === null) return "مبلغ مفتوح";
  return `${price.toLocaleString("en-US")} جنيه${monthly ? " / شهريًا" : ""}`;
}
