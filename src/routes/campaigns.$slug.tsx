import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast, Toaster } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getCampaignBySlug } from "@/lib/campaign-detail.functions";
import { pledgeDonation } from "@/lib/admin.functions";
import { useSession } from "@/hooks/use-session";
import { MapPinIcon } from "lucide-react";

const qo = (slug: string) =>
  queryOptions({
    queryKey: ["campaign", slug],
    queryFn: () => getCampaignBySlug({ data: { slug } }),
  });

export const Route = createFileRoute("/campaigns/$slug")({
  head: ({ params }) => ({
    meta: [
      { title: `حملة ${params.slug} — سَكَن كريم` },
      { name: "description", content: "تفاصيل الحملة وإمكانية التبرع." },
      { property: "og:title", content: `حملة ${params.slug} — سَكَن كريم` },
      { property: "og:description", content: "شارك في تحقيق أثر ملموس بالتبرع لهذه الحملة." },
    ],
  }),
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
              <h1 className="text-3xl md:text-4xl font-black text-primary mb-2">{c.title}</h1>
              {(c.country || c.city) && (
                <div className="flex items-center gap-1 text-sm text-muted-foreground mb-4">
                  <MapPinIcon className="h-4 w-4" />
                  {[c.city, c.country].filter(Boolean).join(" — ")}
                </div>
              )}
              <p className="text-lg text-foreground/90 mb-4">{c.summary}</p>
              {c.description && <div className="prose prose-sm max-w-none text-foreground/80 whitespace-pre-wrap">{c.description}</div>}
            </div>
            {data.updates.length > 0 && (
              <section>
                <h2 className="text-xl font-bold mb-3">التحديثات</h2>
                <ul className="space-y-3">
                  {data.updates.map((u) => (
                    <li key={u.id} className="rounded-xl border border-border bg-card p-4">
                      <div className="font-semibold">{u.title}</div>
                      <div className="text-xs text-muted-foreground mb-1">{new Date(u.created_at).toLocaleDateString("ar")}</div>
                      <p className="text-sm text-foreground/80">{u.body}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
          <aside className="lg:col-span-1">
            <div className="sticky top-20 rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-elevated)]">
              <div className="text-3xl font-black text-primary">
                {Math.round(Number(c.raised_amount)).toLocaleString("en")} {c.currency}
              </div>
              <div className="text-xs text-muted-foreground mb-3">من هدف {Math.round(Number(c.goal_amount)).toLocaleString("en")} {c.currency}</div>
              <div className="h-2 w-full bg-muted rounded-full overflow-hidden mb-1">
                <div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} />
              </div>
              <div className="text-xs text-muted-foreground mb-6">{pct}%</div>
              <PledgeBox campaignId={c.id} currency={c.currency} slug={c.slug} />
            </div>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function PledgeBox({ campaignId, currency, slug }: { campaignId: string; currency: string; slug: string }) {
  const { user } = useSession();
  const qc = useQueryClient();
  const pledgeFn = useServerFn(pledgeDonation);
  const [amount, setAmount] = useState<number>(50);
  const [anon, setAnon] = useState(false);
  const [msg, setMsg] = useState("");

  const m = useMutation({
    mutationFn: (v: { amount: number; is_anonymous: boolean; message?: string }) =>
      pledgeFn({ data: { campaign_id: campaignId, amount: v.amount, currency, is_anonymous: v.is_anonymous, message: v.message } }),
    onSuccess: () => {
      toast.success("تم تسجيل تعهدك بالتبرع. سنتواصل معك لإكمال الدفع.");
      qc.invalidateQueries({ queryKey: ["campaign", slug] });
    },
    onError: (e: any) => toast.error(e.message ?? "تعذّر التسجيل"),
  });

  if (!user) {
    return (
      <Link to="/auth" className="block w-full text-center rounded-lg bg-primary py-2.5 font-semibold text-primary-foreground hover:opacity-90">
        سجّل الدخول للتبرع
      </Link>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (amount < 1) return;
        m.mutate({ amount, is_anonymous: anon, message: msg.trim() || undefined });
      }}
      className="space-y-3"
    >
      <div>
        <label className="block text-sm font-medium mb-1">المبلغ ({currency})</label>
        <input
          type="number" min={1} step={1} value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          className="w-full rounded-lg border border-input bg-background px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <div className="mt-2 flex gap-2">
          {[25, 50, 100, 250].map((v) => (
            <button key={v} type="button" onClick={() => setAmount(v)}
              className="flex-1 rounded-md border border-input bg-background px-2 py-1 text-xs hover:bg-accent">
              {v}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">رسالة (اختياري)</label>
        <textarea maxLength={500} value={msg} onChange={(e) => setMsg(e.target.value)} rows={2}
          className="w-full rounded-lg border border-input bg-background px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring" />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={anon} onChange={(e) => setAnon(e.target.checked)} />
        تبرع باسم مجهول
      </label>
      <button disabled={m.isPending} type="submit"
        className="w-full rounded-lg bg-primary py-2.5 font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50">
        {m.isPending ? "..." : "سجّل تعهد التبرع"}
      </button>
      <p className="text-[11px] text-muted-foreground leading-relaxed">
        بوابة الدفع الآلية غير متاحة حالياً في منطقة تشغيل الحساب. سيتم تسجيل التعهد وسنتواصل معك لإكمال التحويل عبر قناة معتمدة، مع إصدار إيصال رسمي.
      </p>
    </form>
  );
}
