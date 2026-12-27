import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast, Toaster } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ShareButtons } from "@/components/share-buttons";
import { getCampaignBySlug } from "@/lib/campaign-detail.functions";
import { pledgeDonation } from "@/lib/admin.functions";
import { useSession } from "@/hooks/use-session";
import { MapPinIcon, CalendarIcon, TargetIcon } from "lucide-react";

const qo = (slug: string) => queryOptions({
  queryKey: ["campaign", slug],
  queryFn: () => getCampaignBySlug({ data: { slug } }),
});

export const Route = createFileRoute("/campaigns/$slug")({
  head: ({ params, loaderData }) => {
    const c: any = (loaderData as any)?.campaign;
    const title = c ? `${c.title} — مَأوَى` : `حملة ${params.slug} — مَأوَى`;
    const desc = c?.summary ?? "شارك في تحقيق أثر ملموس بالتبرع لهذه الحملة.";
    const meta: any[] = [
      { title },
      { name: "description", content: desc },
      { property: "og:title", content: title },
      { property: "og:description", content: desc },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ];
    if (c?.cover_image_url?.startsWith("https://")) {
      meta.push({ property: "og:image", content: c.cover_image_url });
      meta.push({ name: "twitter:image", content: c.cover_image_url });
    }
    return { meta };
  },
  loader: ({ context, params }) => context.queryClient.ensureQueryData(qo(params.slug)),
  component: CampaignDetailPage,
});

function CampaignDetailPage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(qo(slug));
  const c = data.campaign;

  if (!c) {
    return (
      <div className="min-h-screen flex flex-col">
        <SiteHeader />
        <main className="flex-1 mx-auto max-w-3xl px-4 py-16 text-center">
          <h1 className="text-2xl font-bold mb-2">الحملة غير متاحة</h1>
          <p className="text-muted-foreground mb-6">قد تكون قيد المراجعة أو تم أرشفتها.</p>
          <Link to="/campaigns" className="text-primary font-semibold hover:underline">← كل الحملات</Link>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const pct = Math.min(100, Math.round((Number(c.raised_amount) / Math.max(1, Number(c.goal_amount))) * 100));
  const shareUrl = typeof window !== "undefined" ? window.location.href : `https://sakan-kareem.org/campaigns/${c.slug}`;

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <Toaster richColors position="top-center" />
      <main className="flex-1 mx-auto max-w-5xl px-4 py-10">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            {c.cover_image_url ? (
              <img src={c.cover_image_url} alt={c.title} className="w-full rounded-2xl object-cover" loading="lazy" width={800} height={400} />
            ) : (
              <div className="h-64 w-full rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20" />
            )}
            <div>
              <div className="flex flex-wrap items-center gap-3 mb-3 text-xs">
                <span className="rounded-full bg-primary/10 text-primary px-3 py-1 font-semibold">{categoryLabel(c.category)}</span>
                {(c.country || c.city) && (
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <MapPinIcon className="h-3.5 w-3.5" />{[c.city, c.country].filter(Boolean).join(" — ")}
                  </span>
                )}
                <span className="flex items-center gap-1 text-muted-foreground">
                  <CalendarIcon className="h-3.5 w-3.5" />{new Date(c.created_at).toLocaleDateString("ar")}
                </span>
              </div>
              <h1 className="text-3xl md:text-4xl font-black text-primary mb-3">{c.title}</h1>
              <p className="text-lg text-foreground/90 mb-4">{c.summary}</p>
              {c.description && <div className="prose prose-sm max-w-none text-foreground/80 whitespace-pre-wrap leading-relaxed">{c.description}</div>}
              <div className="mt-6 pt-6 border-t border-border">
                <ShareButtons url={shareUrl} title={c.title} />
              </div>
            </div>
            {data.updates.length > 0 && (
              <section>
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><TargetIcon className="h-5 w-5 text-primary" /> تحديثات الحملة</h2>
                <ol className="relative border-r-2 border-primary/30 pr-6 space-y-4">
                  {data.updates.map((u) => (
                    <li key={u.id} className="relative">
                      <span className="absolute -right-[31px] top-1 h-3 w-3 rounded-full bg-primary ring-4 ring-background" />
                      <div className="rounded-xl border border-border bg-card p-4">
                        <div className="font-semibold">{u.title}</div>
                        <div className="text-xs text-muted-foreground mb-2">{new Date(u.created_at).toLocaleDateString("ar")}</div>
                        <p className="text-sm text-foreground/80 whitespace-pre-wrap">{u.body}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </div>
          <aside className="lg:col-span-1">
            <div className="sticky top-20 rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-elevated)]">
              <div className="text-3xl font-black text-primary">
                {Math.round(Number(c.raised_amount)).toLocaleString("en")} {c.currency}
              </div>
              <div className="text-xs text-muted-foreground mb-3">من هدف {Math.round(Number(c.goal_amount)).toLocaleString("en")} {c.currency}</div>
              <div className="h-3 w-full bg-muted rounded-full overflow-hidden mb-1">
                <div className="h-full bg-gradient-to-l from-primary to-primary/70 transition-all duration-700" style={{ width: `${pct}%` }} />
              </div>
              <div className="text-xs text-muted-foreground mb-6">{pct}% مكتمل</div>
              <PledgeBox campaignId={c.id} currency={c.currency} slug={c.slug} />
            </div>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function categoryLabel(c: string) {
  return ({ build: "بناء", renovation: "ترميم", rent_sponsorship: "كفالة إيجار", disaster_relief: "إغاثة", islamic_finance: "تمويل إسلامي", other: "أخرى" } as any)[c] ?? c;
}

function PledgeBox({ campaignId, currency, slug }: { campaignId: string; currency: string; slug: string }) {
  const { user } = useSession();
  const qc = useQueryClient();
  const pledgeFn = useServerFn(pledgeDonation);
  const effectiveCurrency = currency || "EGP";
  const [amount, setAmount] = useState<number>(300);
  const [fundType, setFundType] = useState<"sadaqah" | "zakat" | "sadaqah_jariyah" | "waqf">("sadaqah");
  const [anon, setAnon] = useState(false);
  const [donorEmail, setDonorEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [monthly, setMonthly] = useState(false);

  const m = useMutation({
    mutationFn: (v: { amount: number; is_anonymous: boolean; message?: string }) =>
      pledgeFn({
        data: {
          campaign_id: campaignId,
          amount: v.amount,
          currency: effectiveCurrency,
          fund_type: fundType,
          is_anonymous: v.is_anonymous,
          donor_email: donorEmail.trim() || user?.email || undefined,
          message: v.message,
        },
      }),
    onSuccess: (res: any) => {
      toast.success(`تم تسجيل مساهمتك (مرجع: ${res?.reference ?? "MAWA"}). سنتواصل معك لإكمال الدفع المعتمد.`);
      qc.invalidateQueries({ queryKey: ["campaign", slug] });
    },
    onError: (e: any) => toast.error(e.message ?? "تعذّر التسجيل"),
  });

  const prefix = monthly ? "شهرياً" : "دفعة واحدة";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (amount < 1) return;
        const message = [monthly ? "[شهري]" : null, msg.trim()].filter(Boolean).join(" ").trim();
        m.mutate({ amount, is_anonymous: anon, message: message || undefined });
      }}
      className="space-y-3"
    >
      <div className="flex rounded-lg border border-input p-1 bg-muted/50">
        <button type="button" onClick={() => setMonthly(false)} className={`flex-1 rounded px-2 py-1.5 text-xs font-medium ${!monthly ? "bg-background shadow" : "text-muted-foreground"}`}>مرة واحدة</button>
        <button type="button" onClick={() => setMonthly(true)} className={`flex-1 rounded px-2 py-1.5 text-xs font-medium ${monthly ? "bg-background shadow" : "text-muted-foreground"}`}>شهري</button>
      </div>
      <div>
        <label className="block text-xs font-medium mb-1">وعاء التبرع</label>
        <select
          value={fundType}
          onChange={(e) => setFundType(e.target.value as any)}
          className="w-full rounded-lg border border-input bg-background px-2.5 py-1.5 text-xs"
        >
          <option value="sadaqah">صدقة عامة</option>
          <option value="zakat">زكاة مال (وعاء منفصل بشرط التمليك)</option>
          <option value="sadaqah_jariyah">صدقة جارية</option>
          <option value="waqf">وقف صيانة واستدامة</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">المبلغ ({effectiveCurrency}) — {prefix}</label>
        <div className="grid grid-cols-4 gap-1.5 mb-2">
          {[50, 100, 300, 600, 1200, 3500, 5000, 0].map((v) => (
            <button key={v} type="button" onClick={() => v > 0 && setAmount(v)}
              className={`rounded-md border px-1 py-1.5 text-xs font-medium transition-colors ${amount === v ? "border-primary bg-primary/10 text-primary" : "border-input hover:bg-accent"}`}>
              {v === 0 ? "مخصص" : v.toLocaleString("en-US")}
            </button>
          ))}
        </div>
        <input
          type="number" min={1} step={1} value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          className="w-full rounded-lg border border-input bg-background px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>
      {!user && (
        <div>
          <label className="block text-xs font-medium mb-1">بريد إلكتروني للإيصال (اختياري — بدون اشتراط تسجيل حساب)</label>
          <input
            type="email"
            maxLength={200}
            value={donorEmail}
            onChange={(e) => setDonorEmail(e.target.value)}
            placeholder="name@example.com"
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      )}
      <div>
        <label className="block text-sm font-medium mb-1">رسالة (اختياري)</label>
        <textarea maxLength={500} value={msg} onChange={(e) => setMsg(e.target.value)} rows={2}
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
      </div>
      <label className="flex items-center gap-2 text-sm cursor-pointer">
        <input type="checkbox" checked={anon} onChange={(e) => setAnon(e.target.checked)} />
        تبرع كفاعل خير (مجهول الاسم)
      </label>
      <button disabled={m.isPending} type="submit"
        className="w-full rounded-lg bg-primary py-3 font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50 transition-opacity">
        {m.isPending ? "..." : `ساهم بـ ${amount.toLocaleString("en-US")} ${effectiveCurrency} ${monthly ? "شهرياً" : ""}`}
      </button>
      <p className="text-[11px] text-muted-foreground leading-relaxed">
        يُسجَّل التبرع في وعائه المالي المخصص، ويُفعَّل التحصيل عبر القنوات المصرية المرخصة (فوري، باي موب، إنستاباي، التحويل البنكي) وفق ترخيص جمع المال بالقانون 149/2019 مع إصدار إيصال رسمي.
      </p>
    </form>
  );
}
