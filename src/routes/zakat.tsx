import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CalculatorIcon, InfoIcon } from "lucide-react";

export const Route = createFileRoute("/zakat")({
  head: () => ({
    meta: [
      { title: "حاسبة الزكاة — سَكَن كريم" },
      { name: "description", content: "احسب زكاة مالك بدقة، ووجّهها مباشرة إلى مصارفها الشرعية في مشاريع السكن." },
      { property: "og:title", content: "حاسبة الزكاة — سَكَن كريم" },
      { property: "og:description", content: "أخرِج زكاتك بيسر إلى مستحقيها." },
    ],
  }),
  component: ZakatPage,
});

function ZakatPage() {
  const [cash, setCash] = useState(0);
  const [gold, setGold] = useState(0); // بالجرام
  const [silver, setSilver] = useState(0);
  const [invest, setInvest] = useState(0);
  const [debts, setDebts] = useState(0);
  const goldPricePerGram = 75; // USD تقريبي — تحديث دوري
  const silverPricePerGram = 0.9;

  const total = useMemo(() => {
    const goldValue = gold * goldPricePerGram;
    const silverValue = silver * silverPricePerGram;
    const net = cash + goldValue + silverValue + invest - debts;
    return Math.max(0, net);
  }, [cash, gold, silver, invest, debts]);

  const nisab = 85 * goldPricePerGram; // نصاب الذهب ~85 جم
  const isDue = total >= nisab;
  const zakat = isDue ? total * 0.025 : 0;

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-4xl px-4 py-10">
        <div className="flex items-center gap-3 mb-2">
          <CalculatorIcon className="h-8 w-8 text-primary" />
          <h1 className="text-3xl md:text-4xl font-black text-primary">حاسبة الزكاة</h1>
        </div>
        <p className="text-muted-foreground mb-8">احسب زكاتك السنوية بدقة، ثم وجّهها إلى مصارفها الشرعية عبر حملات "كفالة الإيجار" و"إعادة الإعمار للفقراء".</p>

        <div className="grid gap-8 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
            <F label="النقدية والأرصدة البنكية (USD)"><Num value={cash} onChange={setCash} /></F>
            <F label="الذهب (جرام)"><Num value={gold} onChange={setGold} /></F>
            <F label="الفضة (جرام)"><Num value={silver} onChange={setSilver} /></F>
            <F label="عروض التجارة والاستثمارات القابلة للتنضيض (USD)"><Num value={invest} onChange={setInvest} /></F>
            <F label="الديون المستحقة عليك (USD)"><Num value={debts} onChange={setDebts} /></F>
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-border bg-card p-6">
              <div className="text-sm text-muted-foreground">إجمالي المال الخاضع</div>
              <div className="text-2xl font-black">{total.toLocaleString("en", { maximumFractionDigits: 0 })} $</div>
              <div className="mt-3 text-sm text-muted-foreground">نصاب الزكاة (تقديري)</div>
              <div className="text-lg font-semibold">{nisab.toLocaleString("en", { maximumFractionDigits: 0 })} $</div>
              <div className={`mt-4 p-3 rounded-lg text-sm ${isDue ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                {isDue ? "الزكاة واجبة" : "لم يبلغ المال النصاب — لا تجب الزكاة"}
              </div>
              <div className="mt-4 pt-4 border-t border-border">
                <div className="text-sm text-muted-foreground">قيمة الزكاة (2.5%)</div>
                <div className="text-3xl font-black text-primary">{zakat.toLocaleString("en", { maximumFractionDigits: 0 })} $</div>
              </div>
              {isDue && (
                <Link to="/campaigns" className="mt-4 block w-full text-center rounded-lg bg-primary py-2.5 font-semibold text-primary-foreground hover:opacity-90">
                  وجّه زكاتك إلى الحملات
                </Link>
              )}
            </div>
            <div className="rounded-xl border border-border bg-muted/30 p-4 text-xs text-muted-foreground flex gap-2">
              <InfoIcon className="h-4 w-4 shrink-0 mt-0.5" />
              <p>الحاسبة تعتمد على أسعار ذهب/فضة تقريبية بالدولار وقد تحتاج تحديثاً. للفتوى الملزمة راجع هيئة شرعية معتمدة. الزكاة تُصرف على مصارفها الثمانية المذكورة في القرآن.</p>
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
