// محرك اختيار الحل السكني — منطق حسابي خالص (يعمل على العميل والخادم).
// يحوّل وصف حالة الأسرة إلى ترتيب للحلول السكنية الأنسب بدل افتراض «شقة للجميع».

export type SolutionInput = {
  hasShelter: "none" | "temporary" | "owned" | "rented"; // وضع المسكن الحالي
  condition: "safe" | "minor" | "major" | "unsafe"; // حالة المسكن إن وُجد
  overcrowded: boolean; // اكتظاظ (أكثر من 3 أفراد بالغرفة)
  rentBurden: "none" | "low" | "high" | "arrears"; // عبء الإيجار
  income: "stable" | "irregular" | "none";
  emergency: boolean; // حريق/انهيار/إخلاء فوري
  ownsLand: boolean;
  canPayMonthly: boolean; // قدرة على سداد قسط شهري بسيط
};

export type SolutionKey =
  | "emergency_shelter"
  | "renovation"
  | "add_room"
  | "rent_arrears"
  | "rent_support"
  | "shared_housing"
  | "vacancy_match"
  | "build_unit"
  | "progressive_ownership"
  | "relocation";

export type Solution = {
  key: SolutionKey;
  label: string;
  description: string;
  program: string; // فئة البرنامج المرتبطة (campaign_category)
  subprogram?: string;
};

export const SOLUTIONS: Record<SolutionKey, Solution> = {
  emergency_shelter: {
    key: "emergency_shelter",
    label: "إيواء طارئ خلال 72 ساعة",
    description: "مأوى مؤقت فوري مع أساسيات المعيشة، ثم تحويل الحالة إلى حل مستدام.",
    program: "disaster_relief",
    subprogram: "emergency_72",
  },
  renovation: {
    key: "renovation",
    label: "ترميم المسكن القائم",
    description: "إصلاح السقف والأساسات والمرافق بدل توفير وحدة جديدة — تدخّل أسرع وأقل كلفة.",
    program: "renovation",
    subprogram: "structure",
  },
  add_room: {
    key: "add_room",
    label: "ابنِ غرفة",
    description: "غرفة أو حمام إضافي لإنهاء الاكتظاظ داخل المسكن نفسه.",
    program: "build",
    subprogram: "room",
  },
  rent_arrears: {
    key: "rent_arrears",
    label: "سداد متأخرات الإيجار",
    description: "إيقاف إجراءات الإخلاء فوراً وتثبيت الأسرة في مسكنها.",
    program: "rent_sponsorship",
    subprogram: "arrears",
  },
  rent_support: {
    key: "rent_support",
    label: "دعم إيجار شهري أو كفالة سنة",
    description: "تخفيف عبء الإيجار على الدخل حتى تستقر الأسرة مالياً.",
    program: "rent_sponsorship",
    subprogram: "monthly",
  },
  shared_housing: {
    key: "shared_housing",
    label: "ساكن مع ساكن",
    description: "مشاركة سكن بضوابط مع أسرة أو فرد لديه غرفة شاغرة، بتكلفة منخفضة.",
    program: "other",
    subprogram: "shared",
  },
  vacancy_match: {
    key: "vacancy_match",
    label: "وحدة من بنك الوحدات الشاغرة",
    description: "ربط الأسرة بوحدة مغلقة يوافق مالكها على تشغيلها اجتماعياً.",
    program: "other",
    subprogram: "vacancy",
  },
  build_unit: {
    key: "build_unit",
    label: "بناء وحدة سكنية",
    description: "الحل الأعلى كلفة — يُخصَّص لمن لا يملك مأوى ولديه أرض أو موقع متاح.",
    program: "build",
    subprogram: "unit",
  },
  progressive_ownership: {
    key: "progressive_ownership",
    label: "تمليك تدريجي / إيجار منتهٍ بالتمليك",
    description: "أقساط ميسّرة تنتقل بها الملكية على مراحل لمن لديه قدرة سداد جزئية.",
    program: "islamic_finance",
    subprogram: "progressive",
  },
  relocation: {
    key: "relocation",
    label: "الانتقال إلى مسكن أنسب",
    description: "تغطية المقدّم ورسوم الانتقال إلى وحدة أقل كلفة وأقرب للعمل والخدمات.",
    program: "rent_sponsorship",
    subprogram: "deposit",
  },
};

export type Ranked = { solution: Solution; score: number; reasons: string[] };

/** ترتيب الحلول حسب ملاءمتها للحالة. النتيجة إرشادية وتخضع لمراجعة بشرية. */
export function recommendSolutions(i: SolutionInput): Ranked[] {
  const s: Partial<Record<SolutionKey, number>> = {};
  const why: Partial<Record<SolutionKey, string[]>> = {};
  const add = (k: SolutionKey, n: number, reason: string) => {
    s[k] = (s[k] ?? 0) + n;
    (why[k] ??= []).push(reason);
  };

  if (i.emergency) add("emergency_shelter", 100, "حالة طارئة تستدعي مأوى فورياً");
  if (i.hasShelter === "none") {
    add("emergency_shelter", 40, "لا يوجد مأوى حالياً");
    add("vacancy_match", 45, "إتاحة وحدة شاغرة أسرع من البناء");
    add("shared_housing", 30, "حل انتقالي منخفض الكلفة");
    add("build_unit", i.ownsLand ? 60 : 25, i.ownsLand ? "توفر أرض يجعل البناء ممكناً" : "البناء حل أخير مرتفع الكلفة");
  }
  if (i.hasShelter === "temporary") {
    add("vacancy_match", 40, "الانتقال من سكن مؤقت إلى وحدة مستقرة");
    add("rent_support", 30, "دعم إيجار يثبّت الأسرة");
  }
  if (i.hasShelter === "owned") {
    if (i.condition === "unsafe") add("renovation", 90, "المسكن غير آمن ويحتاج تدخلاً إنشائياً");
    if (i.condition === "major") add("renovation", 75, "أضرار واضحة تحتاج ترميماً");
    if (i.condition === "minor") add("renovation", 45, "إصلاحات محدودة تمنع تفاقم الضرر");
    if (i.overcrowded) add("add_room", 70, "اكتظاظ داخل مسكن مملوك");
  }
  if (i.hasShelter === "rented") {
    if (i.rentBurden === "arrears") add("rent_arrears", 95, "متأخرات إيجار وخطر إخلاء");
    if (i.rentBurden === "high") {
      add("rent_support", 70, "الإيجار يستهلك نسبة كبيرة من الدخل");
      add("relocation", 45, "الانتقال لوحدة أقل كلفة قد يكون أجدى");
    }
    if (i.overcrowded) add("relocation", 35, "الوحدة الحالية لا تتسع للأسرة");
    if (i.condition === "unsafe" || i.condition === "major") add("relocation", 40, "المسكن المستأجر غير صالح");
  }
  if (i.canPayMonthly && i.income !== "none") {
    add("progressive_ownership", i.hasShelter === "none" ? 55 : 35, "قدرة على سداد قسط شهري تتيح التملك التدريجي");
  }
  if (i.income === "none") {
    add("rent_support", 20, "غياب الدخل يستدعي دعماً مباشراً");
    add("shared_housing", 15, "خفض الكلفة عبر المشاركة");
  }

  return (Object.keys(s) as SolutionKey[])
    .map((k) => ({ solution: SOLUTIONS[k], score: Math.min(100, s[k] ?? 0), reasons: why[k] ?? [] }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);
}
