import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast, Toaster } from "sonner";
import { HeartHandshakeIcon, ShieldCheckIcon, TargetIcon } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { listPrograms } from "@/lib/cases.functions";
import { listActiveCampaigns } from "@/lib/campaigns.functions";
import { pledgeDonation } from "@/lib/admin.functions";
import { subprogramsFor, categoryLabelAr } from "@/lib/subprograms";
import { useSession } from "@/hooks/use-session";
import { BASE_CURRENCY, currencyLabelAr } from "@/lib/currency";

export const Route = createFileRoute("/donate")({
  component: DonatePage,
  head: () => ({
    meta: [
      { title: "تبرّع الآن بالجنيه المصري — مَأوَى" },
      { name: "description", content: "وجّه تبرعك أو زكاتك أو صدقتك الجارية إلى حالة سكنية محددة بالجنيه المصري دون اشتراط إنشاء حساب، وتابع أثره بشفافية." },
      { property: "og:title", content: "تبرّع الآن — مؤسسة مَأوَى" },
      { property: "og:description", content: "اختر وعاء التبرع (صدقة، زكاة، صدقة جارية، وقف صيانة) ووجّهه لحالة سكنية موثّقة." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

const AMOUNTS_EGP = [100, 300, 600, 1200, 3500, 5000];

const FUND_TYPES = [
  { key: "sadaqah", label: "صدقة عامة", hint: "مرنة الصرف لأشد الحالات احتياجاً وصندوق الطوارئ" },
  { key: "zakat", label: "زكاة مال", hint: "وعاء منفصل يُصرف حصراً بشرط التمليك أو سداد غُرم الإيجار" },
  { key: "sadaqah_jariyah", label: "صدقة جارية", hint: "للأسقف المعزولة ووصلات المياه والحمامات وتجهيز ذوي الإعاقة" },
  { key: "waqf", label: "وقف الصيانة والاستدامة", hint: "يُحفظ أصله ويوجَّه عائده لصيانة مساكن الأسر واستدامتها" },
] as const;

type SelectedFund = (typeof FUND_TYPES)[number]["key"];

function DonatePage() {
  const navigate = useNavigate();
  const { user } = useSession();
  const programsFn = useServerFn(listPrograms);
  const campaignsFn = useServerFn(listActiveCampaigns);
  const pledgeFn = useServerFn(pledgeDonation);

  const programsQ = useQuery({ queryKey: ["programs"], queryFn: () => programsFn() });
  const campaignsQ = useQuery({ queryKey: ["campaigns", "active"], queryFn: () => campaignsFn() });

  const [programId, setProgramId] = useState("");
  const [sub, setSub] = useState("");
  const [campaignId, setCampaignId] = useState("");
  const [fundType, setFundType] = useState<SelectedFund>("sadaqah");
  const [amount, setAmount] = useState(600);
  const [anonymous, setAnonymous] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [donorPhone, setDonorPhone] = useState("");
  const [message, setMessage] = useState("");

  const programs = (programsQ.data ?? []) as any[];
  const program = programs.find((p) => p.id === programId);
  const subs = program ? subprogramsFor(program.category) : [];
  const campaigns = ((campaignsQ.data as any)?.data ?? []) as any[];
  const matching = program ? campaigns.filter((c) => c.category === program.category) : campaigns;
  const campaign = campaigns.find((c) => c.id === campaignId);
  const activeCurrency = campaign?.currency ?? BASE_CURRENCY;

  const m = useMutation({
    mutationFn: () => {
      if (!campaignId) throw new Error("اختر الحالة أو الحملة المستفيدة");
      if (!amount || amount < 1) throw new Error("أدخل مبلغاً صحيحاً بالجنيه المصري");
      const subLabel = subs.find((s) => s.key === sub)?.label;
      const fundLabel = FUND_TYPES.find((f) => f.key === fundType)?.label;
      const note = [
        fundLabel ? `الوعاء: ${fundLabel}` : null,
        subLabel ? `التدخل: ${subLabel}` : null,
        message.trim() || null,
      ]
        .filter(Boolean)
        .join(" — ");
      return pledgeFn({
        data: {
          campaign_id: campaignId,
          amount: Number(amount),
          currency: activeCurrency,
          fund_type: fundType,
          is_anonymous: anonymous,
          display_name: anonymous ? undefined : displayName.trim() || undefined,
          donor_email: donorEmail.trim() || user?.email || undefined,
          donor_phone: donorPhone.trim() || undefined,
          message: note || undefined,
          subprogram: sub || undefined,
        },
      });
    },
    onSuccess: (res: any) => {
      toast.success(`تم تسجيل مساهمتك بنجاح (مرجع: ${res?.reference ?? "MAWA"}) — شكراً لك`);
      if (campaign?.slug) navigate({ to: "/campaigns/$slug", params: { slug: campaign.slug } });
    },
    onError: (e: any) => toast.error(e.message ?? "تعذّر تسجيل المساهمة"),
  });

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <Toaster richColors position="top-center" />
      <main className="flex-1 mx-auto w-full max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-black text-primary mb-2">ساهم في تأمين مَأوَى كريم</h1>
        <p className="text-muted-foreground mb-6">
          يمكنك المساهمة مباشرةً دون اشتراط إنشاء حساب مسبق. اختر الوعاء الشرعي والبرنامج والحالة المستفيدة وتابع مسار كل جنيه على صفحة الشفافية.
        </p>

        <div className="mb-6 rounded-2xl border border-primary/25 bg-primary/5 p-4 text-xs leading-relaxed text-muted-foreground flex items-start gap-2.5">
          <ShieldCheckIcon className="h-5 w-5 shrink-0 text-primary mt-0.5" />
          <div>
            <p className="font-bold text-primary mb-1">إفصاح قانوني ومصرفي (القانون رقم 149 لسنة 2019)</p>
            <p>
              تُقيَّد جميع المساهمات بالجنيه المصري في أوعية محاسبية مفصولة (زكاة / صدقات / صدقة جارية / وقف صيانة)، ولا يُصرف أي مبلغ نقداً باليد بل مباشرةً للمقاول المعتمد أو المالك بعد التحقق الهندسي والقانوني. يتم تفعيل التحصيل الإلكتروني المباشر (فوري، باي موب، إنستاباي، ميزة) فور إعلان رقم ترخيص جمع المال الرسمي من وزارة التضامن الاجتماعي.
            </p>
          </div>
        </div>

        <section className="rounded-2xl border border-border bg-card p-5 mb-4">
          <h2 className="font-bold mb-3">1. وعاء التبرع والفصل المحاسبي</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {FUND_TYPES.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setFundType(f.key)}
                className={`rounded-xl border p-3 text-right transition-colors ${fundType === f.key ? "border-primary bg-primary/5" : "border-border hover:bg-accent"}`}
              >
                <div className="font-semibold text-sm">{f.label}</div>
                <div className="text-xs text-muted-foreground">{f.hint}</div>
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 mb-4">
          <h2 className="font-bold mb-3">2. البرنامج السكني (اختياري للفلترة)</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {programs.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => { setProgramId(programId === p.id ? "" : p.id); setSub(""); setCampaignId(""); }}
                className={`rounded-xl border p-3 text-right transition-colors ${programId === p.id ? "border-primary bg-primary/5" : "border-border hover:bg-accent"}`}
              >
                <div className="font-semibold text-sm">{p.name}</div>
                <div className="text-xs text-muted-foreground">{categoryLabelAr(p.category)}</div>
              </button>
            ))}
          </div>
        </section>

        {program && (
          <section className="rounded-2xl border border-border bg-card p-5 mb-4">
            <h2 className="font-bold mb-3">3. نوع التدخل السكني</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {subs.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setSub(s.key)}
                  className={`rounded-xl border p-3 text-right transition-colors ${sub === s.key ? "border-primary bg-primary/5" : "border-border hover:bg-accent"}`}
                >
                  <div className="font-semibold text-sm">{s.label}</div>
                  <div className="text-xs text-muted-foreground">{s.hint}</div>
                </button>
              ))}
            </div>
          </section>
        )}

        <section className="rounded-2xl border border-border bg-card p-5 mb-4">
          <h2 className="font-bold mb-3 flex items-center gap-2"><TargetIcon className="h-4 w-4" /> {program ? "4." : "3."} الحالة / المشروع المستفيد</h2>
          {matching.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              لا توجد حالات منشورة ضمن هذا التصنيف حالياً — اختر برنامجاً آخر أو تصفّح{" "}
              <Link to="/campaigns" className="text-primary underline">كل الحملات المعتمدة</Link>.
            </p>
          ) : (
            <div className="space-y-2">
              {matching.map((c) => {
                const pct = Math.min(100, Math.round((Number(c.raised_amount) / Math.max(1, Number(c.goal_amount))) * 100));
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCampaignId(c.id)}
                    className={`block w-full rounded-xl border p-3 text-right transition-colors ${campaignId === c.id ? "border-primary bg-primary/5" : "border-border hover:bg-accent"}`}
                  >
                    <div className="font-semibold text-sm">{c.title}</div>
                    <div className="text-xs text-muted-foreground mb-2">
                      {c.country}{c.city ? ` / ${c.city}` : ""} · {categoryLabelAr(c.category)}
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-muted">
                      <div className="h-1.5 rounded-full bg-primary" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="mt-1 text-[11px] text-muted-foreground">
                      {Number(c.raised_amount).toLocaleString("en-US")} / {Number(c.goal_amount).toLocaleString("en-US")} {currencyLabelAr(c.currency)} ({pct}%)
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-bold mb-3">{program ? "5." : "4."} مبلغ المساهمة ({currencyLabelAr(activeCurrency)})</h2>
          <div className="flex flex-wrap gap-2 mb-3">
            {AMOUNTS_EGP.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setAmount(a)}
                className={`rounded-lg border px-4 py-2 text-sm font-semibold ${amount === a ? "border-primary bg-primary/10 text-primary" : "border-input hover:bg-accent"}`}
              >
                {a.toLocaleString("en-US")} ج.م
              </button>
            ))}
            <input
              type="number"
              min={1}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              aria-label="مبلغ مخصص بالجنيه المصري"
              className="w-36 rounded-lg border border-input bg-background px-3 py-2 text-sm"
            />
          </div>

          <label className="mb-3 flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} />
            تبرّع كفاعل خير (لا يظهر اسمي في سجل الشفافية العلني)
          </label>

          {!anonymous && (
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={100}
              placeholder="الاسم الظاهر في الإيصال (اختياري)"
              className="mb-2 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
            />
          )}

          {!user && (
            <div className="grid gap-2 sm:grid-cols-2 mb-2">
              <input
                type="email"
                value={donorEmail}
                onChange={(e) => setDonorEmail(e.target.value)}
                maxLength={200}
                placeholder="البريد الإلكتروني لإرسال الإيصال وتحديثات الأثر (اختياري)"
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
              />
              <input
                value={donorPhone}
                onChange={(e) => setDonorPhone(e.target.value)}
                maxLength={30}
                placeholder="هاتف / واتساب لمتابعة التحويل (اختياري)"
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
              />
            </div>
          )}

          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={2}
            maxLength={400}
            placeholder="دعاء أو ملاحظة (اختياري — مثل: صدقة جارية عن والدي)"
            className="mb-3 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
          />

          <div className="flex flex-wrap items-center gap-3">
            <button
              disabled={m.isPending || !campaignId}
              onClick={() => m.mutate()}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-50"
            >
              <HeartHandshakeIcon className="h-4 w-4" />
              {m.isPending ? "جارٍ التسجيل..." : `تأكيد المساهمة (${Number(amount || 0).toLocaleString("en-US")} ${currencyLabelAr(activeCurrency)})`}
            </button>
            {!user && (
              <span className="text-xs text-muted-foreground">
                أو <Link to="/auth" className="text-primary underline">سجّل الدخول</Link> لحفظ تبرعاتك تلقائياً في لوحتك.
              </span>
            )}
          </div>

          <p className="mt-3 text-xs text-muted-foreground">
            تُسجَّل المساهمة برقم مرجعي مرتبط بالحالة والوعاء المختار، وتُحدَّث إلى «مصروف» ثم «موثّق» فور إتمام التحصيل البنكي ومراجعة فواتير المقاول.
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
