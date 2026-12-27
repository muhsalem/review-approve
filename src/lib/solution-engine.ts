// محرك اختيار الحل السكني — منطق حسابي خالص (يعمل على العميل والخادم).
// يحوّل وصف حالة الأسرة إلى ترتيب للحلول السكنية الأنسب بدل افتراض «شقة للجميع».
// تحديث الحوكمة والامتثال (ديسمبر 2026):
// - تم تجميد مسار «ساكن مع ساكن» (shared_housing) درءاً لمخاطر الحماية والخصوصية والنزاعات الإيجارية.
// - تم استبدال «التمليك التدريجي المباشر» بمنحة «تمكين تملّك الإسكان الاجتماعي» عبر الجهات المرخصة التزاماً بالقانون 149/2019 وقوانين الرقابة المالية.
// - تمت إضافة مسار «مَأوَى مُتاح» لتأهيل مساكن كبار السن وذوي الإعاقة وفق الكود المصري للإتاحة (ECP 306).

export type SolutionInput = {
  hasShelter: "none" | "temporary" | "owned" | "rented"; // وضع المسكن الحالي
  condition: "safe" | "minor" | "major" | "unsafe"; // حالة المسكن إن وُجد
  overcrowded: boolean; // اكتظاظ (أكثر من 3 أفراد بالغرفة)
  rentBurden: "none" | "low" | "high" | "arrears"; // عبء الإيجار
  income: "stable" | "irregular" | "none";
  emergency: boolean; // حريق/انهيار/إخلاء فوري
  ownsLand: boolean;
  canPayMonthly: boolean; // قدرة على سداد قسط ميسّر لجهة تمويل عقاري/اجتماعي مرخصة
  hasElderlyOrDisability?: boolean; // وجود مسن أو شخص من ذوي الإعاقة بالأسرة
};

export type SolutionKey =
  | "emergency_shelter"
  | "renovation"
  | "accessibility_rehab"
  | "add_room"
  | "rent_arrears"
  | "rent_support"
  | "vacancy_match"
  | "build_unit"
  | "shmff_cofinance"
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
    description: "وحدة انتقالية مستقلة فورية مع حقيبة معيشة أساسية، ثم تحويل الأسرة إلى حل مستدام.",
    program: "disaster_relief",
    subprogram: "emergency_72",
  },
  renovation: {
    key: "renovation",
    label: "ترميم وتأهيل المسكن القائم",
    description: "فحص إنشائي وإصلاح السقف المعزول والمرافق والحمام الصحي — أسرع وأعلى أثراً بـ 6 أضعاف من البناء الجديد.",
    program: "renovation",
    subprogram: "structure",
  },
  accessibility_rehab: {
    key: "accessibility_rehab",
    label: "مَأوَى مُتاح (تجهيز المسكن لكبار السن وذوي الإعاقة)",
    description: "منحدر دخول، توسيع أبواب، حمام مجهز بمقابض استناد وأرضيات مانعة للانزلاق وفق كود الإتاحة المصري.",
    program: "renovation",
    subprogram: "accessibility",
  },
  add_room: {
    key: "add_room",
    label: "ابنِ غرفة وحماماً إضافياً",
    description: "إضافة غرفة أو دورة مياه صحية لإنهاء الاكتظاظ وحفظ خصوصية الفتيات والأبناء داخل مسكن الأسرة.",
    program: "build",
    subprogram: "room",
  },
  rent_arrears: {
    key: "rent_arrears",
    label: "سداد متأخرات الإيجار والوساطة القانونية",
    description: "تحويل مباشر للمالك بعد التحقق من العقد لإيقاف دعوى الإخلاء فوراً وتثبيت الأسرة.",
    program: "rent_sponsorship",
    subprogram: "arrears",
  },
  rent_support: {
    key: "rent_support",
    label: "دعم فرق الإيجار الشهري أو كفالة سنة",
    description: "تخفيف عبء الإيجار على الدخل (خاصة لكبار السن والأرامل ومستأجري الإيجار القديم المتضررين).",
    program: "rent_sponsorship",
    subprogram: "monthly",
  },
  vacancy_match: {
    key: "vacancy_match",
    label: "وحدة مستقلة من بنك الوحدات الشاغرة",
    description: "ربط الأسرة بوحدة سكنية مستقلة مغلقة يوافق مالكها على تأجيرها اجتماعياً أو إتاحتها بعقد موثّق.",
    program: "other",
    subprogram: "vacancy",
  },
  build_unit: {
    key: "build_unit",
    label: "إحلال وبناء منزل ريفي على أرض مملوكة",
    description: "يُخصَّص حصراً للأسر المعدومة التي انهار مسكنها كلياً وتمتلك أرضاً ثابتة خالية من النزاعات.",
    program: "build",
    subprogram: "unit",
  },
  shmff_cofinance: {
    key: "shmff_cofinance",
    label: "تمكين تملّك الإسكان الاجتماعي (منحة المقدّم)",
    description: "منحة خيرية غير مستردة لتغطية مقدم الحجز ووديعة الصيانة لوحدات صندوق الإسكان الاجتماعي عبر القنوات المرخصة.",
    program: "islamic_finance",
    subprogram: "shmff_cofinance",
  },
  relocation: {
    key: "relocation",
    label: "الانتقال إلى مسكن آمن وأنسب كلفة",
    description: "تغطية المقدّم ورسوم الانتقال من عقار متصدع أو مرتفع الإيجار إلى وحدة آمنة قريبة من المدارس والعمل.",
    program: "rent_sponsorship",
    subprogram: "deposit",
  },
};

export type Ranked = { solution: Solution; score: number; reasons: string[] };

/** ترتيب الحلول حسب ملاءمتها للحالة. النتيجة إرشادية وتخضع دائماً لمراجعة بشرية اجتماعية وهندسية. */
export function recommendSolutions(i: SolutionInput): Ranked[] {
  const s: Partial<Record<SolutionKey, number>> = {};
  const why: Partial<Record<SolutionKey, string[]>> = {};
  const add = (k: SolutionKey, n: number, reason: string) => {
    s[k] = (s[k] ?? 0) + n;
    (why[k] ??= []).push(reason);
  };

  if (i.emergency) add("emergency_shelter", 100, "حالة طارئة تستدعي مأوى انتقالياً فورياً خلال 72 ساعة");
  if (i.hasShelter === "none") {
    add("emergency_shelter", 45, "لا يوجد مأوى حالياً");
    add("vacancy_match", 55, "إتاحة وحدة مستقلة من بنك الوحدات الشاغرة أسرع وأقل كلفة من البناء");
    if (i.ownsLand) {
      add("build_unit", 70, "توفر أرض مملوكة للأسرة يجعل إحلال وبناء منزل ريفي خياراً مستداماً");
    } else {
      add("rent_support", 35, "كفالة إيجار وحدة مستقلة ريثما يستقر وضع الأسرة دون مخاطر مشاركة السكن");
    }
  }
  if (i.hasShelter === "temporary") {
    add("vacancy_match", 50, "الانتقال من سكن مؤقت إلى وحدة مستقلة تحفظ الخصوصية والكرامة");
    add("rent_support", 35, "دعم إيجار يثبّت الأسرة في وحدة مستقلة");
  }
  if (i.hasShelter === "owned") {
    if (i.condition === "unsafe") {
      add("renovation", 90, "المسكن غير آمن ويستلزم معاينة استشارية عاجلة لتقرير التدعيم أو الإحلال");
      if (i.ownsLand) add("build_unit", 55, "في حال تعذّر الإنقاذ الإنشائي هندسياً يُحال المسكن للإحلال على نفس الأرض");
    }
    if (i.condition === "major") add("renovation", 80, "أضرار واضحة في السقف أو الحوائط أو المرافق يعالجها الترميم الشامل بكفاءة");
    if (i.condition === "minor") add("renovation", 50, "إصلاحات وقائية ومرافق صحية تمنع تفاقم الضرر");
    if (i.overcrowded) add("add_room", 70, "اكتظاظ شديد داخل مسكن مملوك يمكن علاجه بإضافة غرفة أو دورة مياه");
  }
  if (i.hasShelter === "rented") {
    if (i.rentBurden === "arrears") add("rent_arrears", 95, "متأخرات إيجار وخطر إخلاء يستوجب السداد المباشر للمالك والوساطة القانونية");
    if (i.rentBurden === "high") {
      add("rent_support", 75, "الإيجار يستهلك نسبة مرهقة من الدخل ويهدد استقرار الأسرة");
      add("relocation", 45, "الانتقال لوحدة مستقلة أقل كلفة قد يحقق استقراراً أطول أمداً");
    }
    if (i.overcrowded) add("relocation", 35, "الوحدة المستأجرة الحالية لا تتسع للأسرة");
    if (i.condition === "unsafe" || i.condition === "major") {
      add("relocation", 60, "المسكن المستأجر غير آمن إنشائياً والانتقال لوحدة سليمة أولى من ترميم ملك الغير دون ضمان بقاء");
    }
  }
  if (i.hasElderlyOrDisability) {
    if (i.hasShelter === "owned" || (i.hasShelter === "rented" && i.condition !== "unsafe")) {
      add("accessibility_rehab", 80, "وجود مسن أو شخص من ذوي الإعاقة يستدعي تجهيز المسكن بمنحدرات وحمام آمن (مَأوَى مُتاح)");
    } else {
      add("vacancy_match", 25, "مراعاة اختيار وحدة أرضية أو مُتاحة حركياً لكبار السن وذوي الإعاقة");
    }
  }
  if (i.canPayMonthly && i.income !== "none") {
    add(
      "shmff_cofinance",
      i.hasShelter === "none" || i.hasShelter === "temporary" ? 55 : 35,
      "قدرة الأسرة على سداد قسط ميسّر تتيح دعمها بمنحة مقدّم وحدات الإسكان الاجتماعي عبر الجهات المرخصة",
    );
  }
  if (i.income === "none") {
    add("rent_support", 25, "غياب الدخل يستدعي كفالة استقرار مباشرة دون تحميل الأسرة أي أقساط");
  }

  return (Object.keys(s) as SolutionKey[])
    .map((k) => ({ solution: SOLUTIONS[k], score: Math.min(100, s[k] ?? 0), reasons: why[k] ?? [] }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);
}
