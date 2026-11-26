import { BarChart3Icon, ShieldCheckIcon } from "lucide-react";
import { IMPACT_FIGURES, formatFigure, isConfirmed } from "@/lib/impact-figures";

/**
 * Store impact counter. Achievement slots render empty until their number is
 * confirmed in src/lib/impact-figures.ts.
 */
export function StoreImpactCounter() {
  const confirmedCount = IMPACT_FIGURES.filter(isConfirmed).length;

  return (
    <section
      aria-labelledby="store-impact-title"
      className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7"
    >
      <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-1 flex items-center gap-2 text-primary">
            <BarChart3Icon className="size-5 shrink-0" aria-hidden="true" />
            <h2 id="store-impact-title" className="text-xl font-bold sm:text-2xl">عدّاد الأثر</h2>
          </div>
          <p className="max-w-xl text-sm text-muted-foreground">
            أرقام الإنجاز تُنشر هنا فقط بعد اعتمادها من فريق مَأوَى. حتى ذلك الوقت تبقى فارغة ولا تُعرض أرقام تقديرية.
          </p>
        </div>
        <span className="rounded-full border border-border bg-muted/40 px-3 py-1 text-xs font-semibold text-muted-foreground">
          {confirmedCount === 0
            ? "بانتظار تأكيد الأرقام"
            : `${confirmedCount} من ${IMPACT_FIGURES.length} أرقام مؤكدة`}
        </span>
      </header>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {IMPACT_FIGURES.map((figure) => (
          <div
            key={figure.id}
            className="rounded-xl border border-dashed border-border bg-muted/20 p-4 text-center"
          >
            <dd className="flex h-9 items-center justify-center">
              {isConfirmed(figure) ? (
                <span className="text-2xl font-black tabular-nums text-primary">{formatFigure(figure)}</span>
              ) : (
                <span
                  className="inline-block h-6 w-16 rounded-md border border-dashed border-border bg-background"
                  aria-label={`${figure.label}: لم يُعتمد بعد`}
                />
              )}
            </dd>
            <dt className="mt-2 text-sm font-semibold text-foreground">{figure.label}</dt>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {isConfirmed(figure) ? figure.source : "قيد التأكيد"}
            </p>
          </div>
        ))}
      </dl>

      <p className="mt-4 flex items-start gap-2 text-xs text-muted-foreground">
        <ShieldCheckIcon className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
        كل رقم يعتمد على سجل حقيقي (تسليم، استلام، تبرع) ولا يُنشر قبل مراجعته. التفاصيل في صفحة الشفافية.
      </p>
    </section>
  );
}
