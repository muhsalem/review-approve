// مؤشر الأمن السكني (Housing Security Index)
// منطق حسابي خالص — يُستخدم على العميل والخادم معاً.

export type HsiBand = "emergency" | "critical" | "high" | "medium" | "low";

export type HsiFactor = {
  key: string;
  label: string;
  weight: number; // مجموع الأوزان = 100
  options: { value: number; label: string }[]; // value 0..4
};

const scale = (labels: [string, string, string, string, string]) =>
  labels.map((label, value) => ({ value, label }));

export const HSI_FACTORS: HsiFactor[] = [
  {
    key: "shelter_condition",
    label: "حالة المسكن الإنشائية",
    weight: 25,
    options: scale([
      "سليم ولا يحتاج تدخّل",
      "تشققات أو تسريبات محدودة",
      "أضرار واضحة تحتاج ترميماً",
      "آيل للسقوط جزئياً",
      "مدمَّر أو غير صالح للسكن",
    ]),
  },
  {
    key: "displacement_risk",
    label: "خطر فقدان المأوى",
    weight: 20,
    options: scale([
      "سكن مستقر ومؤمَّن",
      "ضغوط مالية على الإيجار",
      "تأخّر في السداد",
      "إنذار إخلاء قائم",
      "بلا مأوى حالياً",
    ]),
  },
  {
    key: "income",
    label: "مستوى الدخل والإعالة",
    weight: 15,
    options: scale([
      "دخل ثابت يكفي",
      "دخل ثابت بالكاد يكفي",
      "دخل غير منتظم",
      "دخل ضعيف جداً",
      "لا يوجد دخل",
    ]),
  },
  {
    key: "vulnerability",
    label: "الفئات الهشّة داخل الأسرة",
    weight: 15,
    options: scale([
      "لا يوجد",
      "أطفال دون السن المدرسي",
      "مسن أو مريض مزمن",
      "شخص من ذوي الإعاقة",
      "أسرة بلا عائل (أرملة/أيتام)",
    ]),
  },
  {
    key: "crowding",
    label: "الاكتظاظ السكني",
    weight: 10,
    options: scale([
      "أقل من فردين لكل غرفة",
      "فردان لكل غرفة",
      "3 أفراد لكل غرفة",
      "4 أفراد لكل غرفة",
      "أكثر من 4 أفراد لكل غرفة",
    ]),
  },
  {
    key: "utilities",
    label: "المرافق الأساسية (مياه/صرف/كهرباء)",
    weight: 10,
    options: scale([
      "جميعها متوفرة",
      "انقطاع متكرر",
      "مرفق واحد مفقود",
      "مرفقان مفقودان",
      "لا توجد مرافق",
    ]),
  },
  {
    key: "health_safety",
    label: "أثر المسكن على الصحة والسلامة",
    weight: 5,
    options: scale([
      "لا يوجد أثر",
      "رطوبة أو حشرات",
      "أمراض متكررة بالأسرة",
      "خطر حريق أو صعق",
      "إصابة وقعت بالفعل",
    ]),
  },
];

export const HSI_BANDS: { band: HsiBand; label: string; min: number; slaDays: number; className: string }[] = [
  { band: "emergency", label: "طوارئ", min: 80, slaDays: 3, className: "bg-destructive/15 text-destructive" },
  { band: "critical", label: "حرِج", min: 65, slaDays: 7, className: "bg-orange-500/15 text-orange-600" },
  { band: "high", label: "مرتفع", min: 50, slaDays: 14, className: "bg-amber-500/15 text-amber-600" },
  { band: "medium", label: "متوسط", min: 30, slaDays: 30, className: "bg-primary/10 text-primary" },
  { band: "low", label: "منخفض", min: 0, slaDays: 60, className: "bg-muted text-muted-foreground" },
];

export function bandInfo(band: HsiBand) {
  return HSI_BANDS.find((b) => b.band === band) ?? HSI_BANDS[HSI_BANDS.length - 1];
}

const BAND_RANK: Record<HsiBand, number> = {
  low: 0,
  medium: 1,
  high: 2,
  critical: 3,
  emergency: 4,
};

function elevateBand(current: HsiBand, minimum: HsiBand): HsiBand {
  return BAND_RANK[minimum] > BAND_RANK[current] ? minimum : current;
}

/**
 * يحسب درجة مؤشر الأمن السكني (0..100) مع تطبيق قواعد «الخطر الإنشائي والحياتي القاطع»
 * (Red-Flag Knock-out Rules) بحيث لا تُصنَّف أسرة مهددة بانهيار سقف أو بلا مأوى ضمن فئة بطيئة الاستجابة.
 */
export function computeHsi(answers: Record<string, number>) {
  const factorScores: Record<string, number> = {};
  let total = 0;
  for (const f of HSI_FACTORS) {
    const raw = Math.min(4, Math.max(0, Number(answers[f.key] ?? 0)));
    const pts = Math.round(((raw / 4) * f.weight + Number.EPSILON) * 100) / 100;
    factorScores[f.key] = pts;
    total += pts;
  }
  const weightedScore = Math.round(total * 10) / 10;
  let band = (HSI_BANDS.find((b) => weightedScore >= b.min) ?? HSI_BANDS[HSI_BANDS.length - 1]).band;

  const redFlags: string[] = [];
  const shelter = Number(answers.shelter_condition ?? 0);
  const displacement = Number(answers.displacement_risk ?? 0);
  const safety = Number(answers.health_safety ?? 0);

  // قواعد الرفع القاطع إلى «طوارئ» (استجابة ≤ 3 أيام)
  if (shelter >= 4) {
    band = elevateBand(band, "emergency");
    redFlags.push("خطر إنشائي قاطع: المسكن مدمَّر أو غير صالح للسكن");
  }
  if (displacement >= 4) {
    band = elevateBand(band, "emergency");
    redFlags.push("انعدام مأوى فوري: الأسرة بلا مأوى حالياً");
  }
  if (safety >= 4) {
    band = elevateBand(band, "emergency");
    redFlags.push("خطر حياتي قاطع: وقوع إصابة فعلية بسبب حالة المسكن");
  }

  // قواعد الرفع الإلزامي إلى «حرِج» كحد أدنى (استجابة ≤ 7 أيام)
  if (shelter === 3) {
    band = elevateBand(band, "critical");
    redFlags.push("خطورة إنشائية: المسكن آيل للسقوط جزئياً ويستلزم معاينة مهندس استشاري");
  }
  if (displacement === 3) {
    band = elevateBand(band, "critical");
    redFlags.push("تهديد حيازي عاجل: إنذار إخلاء قائم يهدد بفقدان المسكن");
  }
  if (safety === 3) {
    band = elevateBand(band, "critical");
    redFlags.push("خطر سلامة عاجل: احتمال حريق أو صعق كهربائي قائم");
  }

  const minBandFloor = HSI_BANDS.find((b) => b.band === band)?.min ?? 0;
  const score = Math.max(weightedScore, minBandFloor);

  return {
    score,
    weightedScore,
    band,
    factorScores,
    redFlags,
    overridden: redFlags.length > 0 && score > weightedScore,
  };
}

export const CASE_STAGES = [
  { key: "intake", label: "استلام الطلب" },
  { key: "screening", label: "الفرز الأولي" },
  { key: "field_visit", label: "الزيارة الميدانية" },
  { key: "cost_estimate", label: "تقدير التكلفة" },
  { key: "committee_review", label: "مراجعة اللجنة" },
  { key: "approved", label: "معتمَد" },
  { key: "funding", label: "التمويل" },
  { key: "execution", label: "التنفيذ" },
  { key: "impact_verification", label: "التحقق من الأثر" },
  { key: "closed", label: "مغلق" },
  { key: "rejected", label: "مرفوض" },
  { key: "on_hold", label: "معلَّق" },
] as const;

export type CaseStage = (typeof CASE_STAGES)[number]["key"];

export function stageLabel(stage: string) {
  return CASE_STAGES.find((s) => s.key === stage)?.label ?? stage;
}
