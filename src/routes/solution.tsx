import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CompassIcon, ArrowLeftIcon, BuildingIcon, SirenIcon } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/hooks/use-session";
import { submitEmergencyCase } from "@/lib/cases.functions";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { recommendSolutions, type SolutionInput } from "@/lib/solution-engine";
import { categoryLabelAr } from "@/lib/subprograms";
import { listPublicVacancies } from "@/lib/vacancies.functions";
import { OFFER_LABELS } from "@/routes/vacancies";

export const Route = createFileRoute("/solution")({
  head: () => ({
    meta: [
      { title: "محرك اختيار الحل السكني — مَأوَى" },
      { name: "description", content: "أجب عن أسئلة قصيرة لتحديد الحل السكني الأنسب لحالتك: ترميم، مَأوَى مُتاح لكبار السن وذوي الإعاقة، دعم إيجار، وحدة شاغرة مستقلة، تمكين تملّك أو إيواء طارئ." },
      { property: "og:title", content: "ما الحل السكني الأنسب لحالتك؟" },
      { property: "og:description", content: "لا نفترض شقة جديدة للجميع — نحوّل الاحتياج إلى الحل الأسرع والأكفأ." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SolutionPage,
});

const DEFAULTS: SolutionInput = {
  hasShelter: "rented",
  condition: "minor",
  overcrowded: false,
  rentBurden: "high",
  income: "irregular",
  emergency: false,
  ownsLand: false,
  canPayMonthly: false,
  hasElderlyOrDisability: false,
};

function SolutionPage() {
  const [i, setI] = useState<SolutionInput>(DEFAULTS);
  const [gov, setGov] = useState("");
  const ranked = useMemo(() => recommendSolutions(i), [i]);
  const vacFn = useServerFn(listPublicVacancies);
  const vacQ = useQuery({ queryKey: ["vacancies", "public"], queryFn: () => vacFn() });

  const needsVacancy = ranked.some((r) => r.solution.key === "vacancy_match" || r.solution.key === "emergency_shelter");
  const vacancies = ((vacQ.data as any)?.data ?? []).filter((v: any) => !gov || String(v.governorate).includes(gov)).slice(0, 6);

  const set = <K extends keyof SolutionInput>(k: K, v: SolutionInput[K]) => setI((s) => ({ ...s, [k]: v }));

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-10">
        <div className="flex items-center gap-3 mb-2">
          <CompassIcon className="h-8 w-8 text-primary" />
          <h1 className="text-3xl md:text-4xl font-black text-primary">ما الحل السكني الأنسب لحالتك؟</h1>
        </div>
        <p className="text-muted-foreground mb-8 max-w-2xl">
          ليس كل احتياج سكني يُحلّ بوحدة جديدة. أجب عن الأسئلة التالية وسنرتّب لك أنسب الحلول
          مع سبب كل توصية. النتيجة إرشادية وتخضع لمراجعة بشرية اجتماعية وهندسية.
        </p>

        <EmergencyPanel open={i.emergency} onOpen={() => set("emergency", true)} />


        <div className="grid gap-8 lg:grid-cols-[380px_1fr]">
          <section className="rounded-2xl border border-border bg-card p-6 space-y-4 h-fit">
            <Q label="وضع المسكن الحالي">
              <Sel value={i.hasShelter} onChange={(v) => set("hasShelter", v as any)} options={[
                ["none", "بلا مأوى"], ["temporary", "سكن مؤقت / عند الأقارب"],
                ["owned", "مسكن مملوك للأسرة"], ["rented", "مسكن بالإيجار"],
              ]} />
            </Q>
            <Q label="حالة المسكن (إن وُجد)">
              <Sel value={i.condition} onChange={(v) => set("condition", v as any)} options={[
                ["safe", "آمن وصالح"], ["minor", "أعطال محدودة"],
                ["major", "أضرار كبيرة"], ["unsafe", "آيل للسقوط / غير صالح"],
              ]} />
            </Q>
            <Q label="عبء الإيجار">
              <Sel value={i.rentBurden} onChange={(v) => set("rentBurden", v as any)} options={[
                ["none", "لا يوجد إيجار"], ["low", "إيجار محتمل"],
                ["high", "إيجار مرهق جداً"], ["arrears", "متأخرات وخطر إخلاء"],
              ]} />
            </Q>
            <Q label="الدخل">
              <Sel value={i.income} onChange={(v) => set("income", v as any)} options={[
                ["stable", "ثابت"], ["irregular", "غير منتظم"], ["none", "لا يوجد"],
              ]} />
            </Q>
            <Chk label="اكتظاظ شديد (أكثر من 3 أفراد بالغرفة)" checked={i.overcrowded} onChange={(v) => set("overcrowded", v)} />
            <Chk label="تضم الأسرة مسناً أو شخصاً من ذوي الإعاقة" checked={Boolean(i.hasElderlyOrDisability)} onChange={(v) => set("hasElderlyOrDisability", v)} />
            <Chk label="حالة طارئة (حريق / انهيار / إخلاء فوري)" checked={i.emergency} onChange={(v) => set("emergency", v)} />
            <Chk label="لدى الأسرة قطعة أرض مملوكة خالية من النزاع" checked={i.ownsLand} onChange={(v) => set("ownsLand", v)} />
            <Chk label="القدرة على سداد قسط ميسّر لجهة تمويل مرخصة" checked={i.canPayMonthly} onChange={(v) => set("canPayMonthly", v)} />
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold">الحلول المقترحة</h2>
            {ranked.length === 0 ? (
              <p className="text-sm text-muted-foreground">اختر بيانات الحالة لعرض التوصيات.</p>
            ) : (
              <ol className="space-y-3">
                {ranked.map((r, idx) => (
                  <li key={r.solution.key} className="rounded-2xl border border-border bg-card p-5">
                    <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold">{idx + 1}. {r.solution.label}</span>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="rounded-full bg-accent px-2.5 py-0.5">{categoryLabelAr(r.solution.program)}</span>
                        <span className="rounded-full bg-primary/10 px-2.5 py-0.5 font-semibold text-primary">ملاءمة {r.score}%</span>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{r.solution.description}</p>
                    <ul className="mb-3 space-y-0.5 text-xs text-muted-foreground">
                      {r.reasons.map((why) => <li key={why}>• {why}</li>)}
                    </ul>
                    <div className="flex flex-wrap gap-2 text-xs">
                      <Link to="/apply" className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 font-semibold text-primary-foreground">
                        تقديم طلب مجاني <ArrowLeftIcon className="h-3 w-3" />
                      </Link>
                      <Link to="/donate" className="rounded-md border border-input px-3 py-1.5 font-medium hover:bg-accent">ادعم هذا الحل</Link>
                      {r.solution.key === "vacancy_match" && (
                        <Link to="/vacancies" className="rounded-md border border-input px-3 py-1.5 font-medium hover:bg-accent">تصفّح الوحدات الشاغرة</Link>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            )}

            {needsVacancy && (
              <div className="mt-8">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <BuildingIcon className="h-5 w-5 text-primary" />
                  <h2 className="text-xl font-bold">وحدات شاغرة قد تناسبك</h2>
                  <input value={gov} onChange={(e) => setGov(e.target.value)} placeholder="فلترة بالمحافظة"
                    className="rounded-lg border border-input bg-background px-3 py-1.5 text-sm" />
                </div>
                {vacancies.length === 0 ? (
                  <p className="text-sm text-muted-foreground">لا توجد وحدات معتمدة مطابقة حالياً.</p>
                ) : (
                  <ul className="grid gap-3 sm:grid-cols-2">
                    {vacancies.map((v: any) => (
                      <li key={v.id} className="rounded-xl border border-border bg-card p-4 text-sm">
                        <div className="font-semibold">{v.unit_type} · {v.rooms} غرفة</div>
                        <div className="text-xs text-muted-foreground">{v.governorate}{v.city ? ` / ${v.city}` : ""} — {OFFER_LABELS[v.offer_type] ?? v.offer_type}</div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function Q({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold">{label}</span>
      {children}
    </label>
  );
}

function Sel({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
      {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  );
}

function Chk({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 rounded border-input" />
      {label}
    </label>
  );
}

const DANGERS: [string, string][] = [
  ["collapse", "خطر انهيار المبنى"],
  ["fire", "حريق أو أضرار حريق"],
  ["eviction", "إخلاء فوري / طرد من المسكن"],
  ["homeless", "بلا مأوى الآن"],
  ["flood", "سيول أو غرق المسكن"],
  ["other", "خطر عاجل آخر"],
];

function EmergencyPanel({ open, onOpen }: { open: boolean; onOpen: () => void }) {
  const { user, loading } = useSession();
  const submit = useServerFn(submitEmergencyCase);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<{ id: string; score: number } | null>(null);
  const [f, setF] = useState({
    full_name: "", phone: "", city: "", household_size: "", danger: "collapse", situation: "",
  });
  const upd = (k: string, v: string) => setF((s) => ({ ...s, [k]: v }));

  if (!open) {
    return (
      <div className="mb-8 flex flex-wrap items-center gap-3 rounded-2xl border border-destructive/40 bg-destructive/5 p-4">
        <SirenIcon className="h-5 w-5 text-destructive" />
        <span className="text-sm font-semibold">حالتك طارئة (انهيار، حريق، إخلاء فوري، بلا مأوى)؟</span>
        <button onClick={onOpen} className="rounded-md bg-destructive px-3 py-1.5 text-xs font-bold text-destructive-foreground">
          افتح مسار الطوارئ السكنية
        </button>
      </div>
    );
  }

  if (done) {
    return (
      <div className="mb-8 rounded-2xl border border-destructive/40 bg-destructive/5 p-6">
        <h2 className="mb-1 text-lg font-bold text-destructive">تم استلام طلب الطوارئ</h2>
        <p className="text-sm text-muted-foreground">
          رقم الطلب: <span className="font-mono">{done.id.slice(0, 8)}</span> — درجة المؤشر {done.score}.
          أُخطر فريق المراجعة فوراً وسيتم التواصل خلال 24 ساعة.
        </p>
        <Link to="/dashboard" className="mt-3 inline-block rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground">
          متابعة الطلب من لوحتي
        </Link>
      </div>
    );
  }

  return (
    <section className="mb-8 rounded-2xl border border-destructive/40 bg-destructive/5 p-6">
      <div className="mb-1 flex items-center gap-2">
        <SirenIcon className="h-5 w-5 text-destructive" />
        <h2 className="text-lg font-bold text-destructive">طوارئ سكنية — طلب فوري</h2>
      </div>
      <p className="mb-4 text-sm text-muted-foreground">
        يُنشئ هذا النموذج طلباً عاجلاً في سجل الحالات بأعلى أولوية، مع إشعار فوري لفريق المراجعة ومهلة استجابة 24 ساعة.
      </p>

      {!loading && !user ? (
        <Link to="/auth" className="inline-block rounded-md bg-destructive px-4 py-2 text-sm font-bold text-destructive-foreground">
          سجّل الدخول لإرسال طلب طارئ
        </Link>
      ) : (
        <form
          className="grid gap-3 sm:grid-cols-2"
          onSubmit={async (e) => {
            e.preventDefault();
            setSending(true);
            try {
              const res: any = await submit({
                data: {
                  full_name: f.full_name.trim(),
                  phone: f.phone.trim(),
                  country: "مصر",
                  city: f.city.trim(),
                  household_size: f.household_size ? Number(f.household_size) : undefined,
                  danger: f.danger as any,
                  situation: f.situation.trim(),
                },
              });
              setDone({ id: res.id, score: res.score });
              toast.success("تم إرسال طلب الطوارئ وإخطار الفريق");
            } catch (err: any) {
              toast.error(err?.message ?? "تعذّر إرسال الطلب");
            } finally {
              setSending(false);
            }
          }}
        >
          <Inp label="الاسم الكامل" value={f.full_name} onChange={(v) => upd("full_name", v)} required />
          <Inp label="رقم التواصل" value={f.phone} onChange={(v) => upd("phone", v)} required />
          <Inp label="المحافظة / المدينة" value={f.city} onChange={(v) => upd("city", v)} required />
          <Inp label="عدد أفراد الأسرة" value={f.household_size} onChange={(v) => upd("household_size", v)} type="number" />
          <Q label="نوع الخطر">
            <Sel value={f.danger} onChange={(v) => upd("danger", v)} options={DANGERS} />
          </Q>
          <label className="sm:col-span-2 block">
            <span className="mb-1 block text-xs font-semibold">وصف الحالة الطارئة</span>
            <textarea
              required minLength={20} rows={3} value={f.situation}
              onChange={(e) => upd("situation", e.target.value)}
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
              placeholder="اشرح ما حدث ومتى، وعدد الأشخاص المعرّضين للخطر الآن"
            />
          </label>
          <div className="sm:col-span-2">
            <button disabled={sending} className="rounded-md bg-destructive px-4 py-2 text-sm font-bold text-destructive-foreground disabled:opacity-60">
              {sending ? "جارٍ الإرسال…" : "إرسال طلب طوارئ الآن"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

function Inp({ label, value, onChange, required, type = "text" }: { label: string; value: string; onChange: (v: string) => void; required?: boolean; type?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold">{label}</span>
      <input
        type={type} value={value} required={required} onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
      />
    </label>
  );
}
