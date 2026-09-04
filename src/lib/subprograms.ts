// البرامج الفرعية لكل فئة برنامج — منطق عرض خالص (يعمل على العميل والخادم).
export type SubProgram = { key: string; label: string; hint: string };

export const SUBPROGRAMS: Record<string, SubProgram[]> = {
  build: [
    { key: "unit", label: "وحدة سكنية كاملة", hint: "تمويل بناء وحدة لأسرة بلا مأوى" },
    { key: "room", label: "ابنِ غرفة", hint: "غرفة إضافية لأسرة تعاني الاكتظاظ" },
    { key: "roof", label: "سقف آمن", hint: "صبّ سقف بديل للسقف الآيل للسقوط" },
    { key: "sqm", label: "متر سكن", hint: "مساهمة بقيمة متر مربع من وحدة" },
  ],
  renovation: [
    { key: "structure", label: "ترميم إنشائي", hint: "معالجة التشققات والأساسات" },
    { key: "bathroom", label: "حمام صحي", hint: "إنشاء أو تأهيل دورة مياه" },
    { key: "utilities", label: "مرافق أساسية", hint: "مياه وصرف وكهرباء آمنة" },
    { key: "doors", label: "أبواب وشبابيك", hint: "تأمين وستر المسكن" },
  ],
  rent_sponsorship: [
    { key: "yearly", label: "كفالة إيجار سنة", hint: "12 شهراً لأسرة معرّضة للإخلاء" },
    { key: "monthly", label: "دعم إيجار شهري", hint: "مساهمة شهرية جزئية" },
    { key: "arrears", label: "سداد متأخرات", hint: "إيقاف إجراءات الإخلاء فوراً" },
    { key: "deposit", label: "مقدّم ورسوم انتقال", hint: "تمكين الانتقال لمسكن أنسب" },
  ],
  disaster_relief: [
    { key: "emergency_72", label: "إيواء طارئ 72 ساعة", hint: "مأوى فوري بعد حريق أو انهيار" },
    { key: "furniture", label: "بنك الأثاث", hint: "أساسيات المعيشة بعد الكارثة" },
    { key: "rebuild", label: "إعادة إعمار", hint: "إصلاح ما دمّرته الكارثة" },
  ],
  islamic_finance: [
    { key: "progressive", label: "تمليك تدريجي", hint: "انتقال الملكية على مراحل" },
    { key: "rent_to_own", label: "إيجار منتهٍ بالتمليك", hint: "أقساط ميسّرة نحو التملك" },
    { key: "waqf", label: "وقف سكني", hint: "أصل دائم يموّل السكن" },
  ],
  other: [
    { key: "general", label: "دعم عام", hint: "يوجَّه لأكثر الحالات احتياجاً" },
    { key: "vacancy", label: "بنك الوحدات الشاغرة", hint: "تشغيل وحدات مغلقة لصالح الأسر" },
    { key: "shared", label: "ساكن مع ساكن", hint: "مشاركة سكن بتكلفة منخفضة" },
  ],
};

export function subprogramsFor(category: string): SubProgram[] {
  return SUBPROGRAMS[category] ?? SUBPROGRAMS.other;
}

export function categoryLabelAr(c: string) {
  return (
    ({
      build: "بناء",
      renovation: "ترميم",
      rent_sponsorship: "كفالة إيجار",
      disaster_relief: "إغاثة",
      islamic_finance: "تمويل إسلامي",
      other: "أخرى",
    } as Record<string, string>)[c] ?? c
  );
}
