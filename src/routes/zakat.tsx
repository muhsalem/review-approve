import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CalculatorIcon, InfoIcon, ShieldCheckIcon } from "lucide-react";
import {
  calculateZakatEGP,
  DEFAULT_GOLD_24K_EGP,
  DEFAULT_SILVER_EGP,
  ZAKAT_PRICING_DATE,
} from "@/lib/zakat";

export const Route = createFileRoute("/zakat")({
  head: () => ({
    meta: [
      { title: "حاسبة الزكاة الشرعية بالجنيه المصري — مَأوَى" },
      { name: "description", content: "احسب زكاة مالك بالجنيه المصري وفق نصاب الذهب (85 جراماً عيار 24)، ووجّهها لمصارفها الشرعية وفق ضوابط التمليك وسداد غُرم الإيجار." },
      { property: "og:title", content: "حاسبة الزكاة الشرعية — مَأوَى" },
      { property: "og:description", content: "نصاب الذهب بالجنيه المصري مع ضوابط شرعية صارمة لفصل وعاء الزكاة." },
    ],
  }),
  component: ZakatPage,
});

function ZakatPage() {
  const [cashEGP, setCashEGP] = useState(0);
  const [gold24Grams, setGold24Grams] = useState(0);
  const [gold21Grams, setGold21Grams] = useState(0);
  const [silverGrams, setSilverGrams] = useState(0);
  const [investmentsEGP, setInvestmentsEGP] = useState(0);
  const [shortTermDebtsEGP, setShortTermDebtsEGP] = useState(0);
  const [gold24PriceEGP, setGold24PriceEGP] = useState(DEFAULT_GOLD_24K_EGP);

  const result = useMemo(
    () =>
      calculateZakatEGP({
        cashEGP,
        gold24Grams,
        gold21Grams,
        silverGrams,
        investmentsEGP,
        shortTermDebtsEGP,
        gold24PriceEGP,
        silverPriceEGP: DEFAULT_SILVER_EGP,
      }),
    [cashEGP, gold24Grams, gold21Grams, silverGrams, investmentsEGP, shortTermDebtsEGP, gold24PriceEGP],
  );

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-4xl px-4 py-10 w-full">
        <div className="flex items-center gap-3 mb-2">
          <CalculatorIcon className="h-8 w-8 text-primary" />
          <h1 className="text-3xl md:text-4xl font-black text-primary">حاسبة الزكاة الشرعية (ج.م)</h1>
        </div>
        <p className="text-muted-foreground mb-8 max-w-2xl">
          احسب زكاتك السنوية بالجنيه المصري وفق معيار نصاب الذهب المعتمد لدى دار الإفتاء المصرية (85 جراماً من الذهب عيار 24 بعد حولان الحول الهجري)، ووجّهها إلى مصارفها الشرعية المنضبطة.
        </p>

        <div className="grid gap-8 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
            <F label={`سعر جرام الذهب عيار 24 اليوم (ج.م — مرجع ${ZAKAT_PRICING_DATE})`}>
              <Num value={gold24PriceEGP} onChange={(v) => setGold24PriceEGP(v || DEFAULT_GOLD_24K_EGP)} />
              <span className="mt-1 block text-xs text-muted-foreground">
                يعادل لعيار 21 نحو {Math.round(result.gold21Price).toLocaleString("en-US")} ج.م/جم — يمكنك تعديل السعر اللحظي لمحلات الصاغة يوم إخراج الزكاة.
              </span>
            </F>
            <F label="النقدية والأرصدة البنكية والودائع (ج.م)"><Num value={cashEGP} onChange={setCashEGP} /></F>
            <div className="grid grid-cols-2 gap-3">
              <F label="ذهب عيار 21 للادخار (جرام)"><Num value={gold21Grams} onChange={setGold21Grams} /></F>
              <F label="ذهب عيار 24 / سبائك (جرام)"><Num value={gold24Grams} onChange={setGold24Grams} /></F>
            </div>
            <F label="الفضة المدّخرة (جرام)"><Num value={silverGrams} onChange={setSilverGrams} /></F>
            <F label="عروض التجارة والأسهم والأوعية القابلة للتنضيض (ج.م)"><Num value={investmentsEGP} onChange={setInvestmentsEGP} /></F>
            <F label="الديون الحالة المستحقة عليك خلال العام (ج.م)"><Num value={shortTermDebtsEGP} onChange={setShortTermDebtsEGP} /></F>
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-border bg-card p-6">
              <div className="text-sm text-muted-foreground">صافي المال الخاضع للزكاة</div>
              <div className="text-2xl font-black">{result.netWealthEGP.toLocaleString("en-US")} ج.م</div>
              <div className="mt-3 text-sm text-muted-foreground">نصاب الزكاة الشرعي (85 جم ذهب عيار 24)</div>
              <div className="text-lg font-semibold">{result.nisabEGP.toLocaleString("en-US")} ج.م</div>
              <div className={`mt-4 p-3 rounded-lg text-sm font-medium ${result.isDue ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                {result.isDue
                  ? "بلغ المال النصاب — تجب فيه الزكاة إذا حال عليه الحول الهجري"
                  : "لم يبلغ صافي المال النصاب — لا تجب فيه زكاة المال"}
              </div>
              <div className="mt-4 pt-4 border-t border-border">
                <div className="text-sm text-muted-foreground">قيمة الزكاة الواجبة (2.5% — ربع العشر)</div>
                <div className="text-3xl font-black text-primary">{result.zakatDueEGP.toLocaleString("en-US")} ج.م</div>
              </div>
              {result.isDue && (
                <Link to="/donate" className="mt-4 block w-full text-center rounded-lg bg-primary py-2.5 font-semibold text-primary-foreground hover:opacity-90">
                  وجّه زكاتك إلى وعاء الزكاة المنفصل
                </Link>
              )}
            </div>

            <div className="rounded-xl border border-primary/25 bg-primary/5 p-4 text-xs leading-relaxed space-y-2">
              <p className="font-bold text-primary flex items-center gap-1.5">
                <ShieldCheckIcon className="h-4 w-4 shrink-0" /> ضوابط صرف الزكاة في «مَأوَى» (شرط التمليك)
              </p>
              <ul className="list-disc pe-4 space-y-1 text-muted-foreground">
                <li>تُحفظ أموال الزكاة في <strong>وعاء محاسبي وبنكي منفصل تماماً</strong> عن الصدقات والأوقاف.</li>
                <li>تُصرف الزكاة حصراً للأسر المستحقة شرعاً في: <strong>سداد متأخرات إيجار الغارمين المهددين بالإخلاء</strong>، أو <strong>كفالة إيجار الفقراء والمساكين</strong>، أو <strong>ترميم مسكن مملوك للفقير بتوكيل صريح منه</strong>.</li>
                <li>لا تُصرف أموال الزكاة في إنشاء أصول عقارية مملوكة للمؤسسة أو في الأوقاف، وتُغطى الإدارة من وعاء الصدقات والوقف ما أمكن.</li>
              </ul>
            </div>

            <div className="rounded-xl border border-border bg-muted/30 p-4 text-xs text-muted-foreground flex gap-2">
              <InfoIcon className="h-4 w-4 shrink-0 mt-0.5" />
              <p>هذه الحاسبة استرشادية؛ للحالات التفصيلية (كحليّ الزينة، أو زكاة الزروع والعقارات الاستثمارية) يُرجع لدار الإفتاء المصرية أو هيئة شرعية معتمدة.</p>
            </div>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function Num({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <input type="number" min={0} step="any" value={value || ""} onChange={(e) => onChange(Number(e.target.value) || 0)}
      className="w-full rounded-lg border border-input bg-background px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring" />
  );
}
function F({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-1 block text-sm font-medium">{label}</span>{children}</label>;
}
