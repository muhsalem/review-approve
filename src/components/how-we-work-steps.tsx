import { SearchIcon, ClipboardCheckIcon, LightbulbIcon, HandCoinsIcon, HardHatIcon, BarChart3Icon } from "lucide-react";

export const HOW_WE_WORK_STEPS = [
  { n: "01", t: "نكتشف الاحتياج", d: "نستقبل طلب الأسرة أو بلاغ الشريك المحلي، ونسجّل وضع السكن الحالي باحترام وخصوصية.", icon: SearchIcon },
  { n: "02", t: "نقيّم الحالة", d: "باحث اجتماعي وفني يقيّمان الحالة بمؤشر الاحتياج السكني، والقرار النهائي دائمًا بشري.", icon: ClipboardCheckIcon },
  { n: "03", t: "نضع الحل", d: "نختار الأنسب: بناء أو ترميم أو سقف أو مياه أو تجهيز ملائم أو سكن بديل.", icon: LightbulbIcon },
  { n: "04", t: "نموّل المشروع", d: "نفتح المشروع للتبرع العام أو الزكاة أو الشركات، مع فصل محاسبي واضح لكل مصدر.", icon: HandCoinsIcon },
  { n: "05", t: "ننفذ ونراقب", d: "مقاولون موثّقون ينفذون، ونتابع كل مرحلة بزيارات وصور وفواتير.", icon: HardHatIcon },
  { n: "06", t: "نقيس الأثر", d: "نقارن حالة السكن قبل وبعد، وننشر النتائج دون كشف هوية الأسرة.", icon: BarChart3Icon },
] as const;

export function HowWeWorkSteps() {
  return (
    <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {HOW_WE_WORK_STEPS.map((s) => (
        <li key={s.n} className="relative rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-soft)]">
          <div className="mb-4 flex items-center justify-between">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <s.icon className="h-5 w-5" />
            </span>
            <span className="text-3xl font-black text-secondary" dir="ltr">{s.n}</span>
          </div>
          <h3 className="mb-1 text-lg font-bold">{s.t}</h3>
          <p className="text-sm leading-relaxed text-muted-foreground">{s.d}</p>
        </li>
      ))}
    </ol>
  );
}
