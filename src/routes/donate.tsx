import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast, Toaster } from "sonner";
import { HeartHandshakeIcon, TargetIcon } from "lucide-react";
import { listPrograms } from "@/lib/cases.functions";
import { listActiveCampaigns } from "@/lib/campaigns.functions";
import { pledgeDonation } from "@/lib/admin.functions";
import { subprogramsFor, categoryLabelAr } from "@/lib/subprograms";
import { useSession } from "@/hooks/use-session";

export const Route = createFileRoute("/donate")({
  component: DonatePage,
  head: () => ({
    meta: [
      { title: "تبرّع الآن — سكن كريم" },
      { name: "description", content: "اختر البرنامج والبرنامج الفرعي ووجّه تبرعك إلى حالة سكنية محددة، وتابع أثره مباشرة على صفحة الحملة." },
      { property: "og:title", content: "تبرّع الآن — سكن كريم" },
      { property: "og:description", content: "وجّه تبرعك إلى حالة سكنية محددة وتابع أثره." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

const AMOUNTS = [100, 250, 500, 1000, 2500];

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
  const [amount, setAmount] = useState(250);
  const [anonymous, setAnonymous] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [message, setMessage] = useState("");

  const programs = (programsQ.data ?? []) as any[];
  const program = programs.find((p) => p.id === programId);
  const subs = program ? subprogramsFor(program.category) : [];
  const campaigns = ((campaignsQ.data as any)?.data ?? []) as any[];
  const matching = program ? campaigns.filter((c) => c.category === program.category) : campaigns;
  const campaign = campaigns.find((c) => c.id === campaignId);

  const m = useMutation({
    mutationFn: () => {
      if (!campaignId) throw new Error("اختر الحالة/الحملة المستفيدة");
      if (!amount || amount < 1) throw new Error("أدخل مبلغاً صحيحاً");
      const subLabel = subs.find((s) => s.key === sub)?.label;
      const note = [subLabel ? `البرنامج الفرعي: ${subLabel}` : null, message.trim() || null]
        .filter(Boolean).join(" — ");
      return pledgeFn({ data: {
        campaign_id: campaignId,
        amount: Number(amount),
        currency: campaign?.currency ?? "USD",
        is_anonymous: anonymous,
        display_name: anonymous ? undefined : displayName.trim() || undefined,
        message: note || undefined,
        subprogram: sub || undefined,
      } });
    },
    onSuccess: () => {
      toast.success("تم تسجيل تعهد التبرع — شكراً لك");
      if (campaign?.slug) navigate({ to: "/campaigns/$slug", params: { slug: campaign.slug } });
    },
    onError: (e: any) => toast.error(e.message ?? "تعذّر تسجيل التبرع"),
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Toaster richColors position="top-center" />
      <h1 className="text-3xl font-black mb-2">تبرّع الآن</h1>
      <p className="text-muted-foreground mb-8">
        اختر البرنامج ثم نوع التدخل السكني، ووجّه تبرعك إلى حالة محددة لترى أثره مباشرة على صفحتها.
      </p>

      <section className="rounded-2xl border border-border bg-card p-5 mb-4">
        <h2 className="font-bold mb-3">1. البرنامج</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {programs.map((p) => (
            <button
              key={p.id}
              onClick={() => { setProgramId(p.id); setSub(""); setCampaignId(""); }}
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
          <h2 className="font-bold mb-3">2. نوع التدخل السكني</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {subs.map((s) => (
              <button
                key={s.key}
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
        <h2 className="font-bold mb-3 flex items-center gap-2"><TargetIcon className="h-4 w-4" /> 3. الحالة المستفيدة</h2>
        {matching.length === 0 ? (
          <p className="text-sm text-muted-foreground">لا توجد حالات منشورة ضمن هذا البرنامج حالياً — اختر برنامجاً آخر أو تصفّح <Link to="/campaigns" className="text-primary underline">كل الحالات</Link>.</p>
        ) : (
          <div className="space-y-2">
            {matching.map((c) => {
              const pct = Math.min(100, Math.round((Number(c.raised_amount) / Math.max(1, Number(c.goal_amount))) * 100));
              return (
                <button
                  key={c.id}
                  onClick={() => setCampaignId(c.id)}
                  className={`block w-full rounded-xl border p-3 text-right transition-colors ${campaignId === c.id ? "border-primary bg-primary/5" : "border-border hover:bg-accent"}`}
                >
                  <div className="font-semibold text-sm">{c.title}</div>
                  <div className="text-xs text-muted-foreground mb-2">{c.country}{c.city ? ` / ${c.city}` : ""} · {categoryLabelAr(c.category)}</div>
                  <div className="h-1.5 w-full rounded-full bg-muted">
                    <div className="h-1.5 rounded-full bg-primary" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="mt-1 text-[11px] text-muted-foreground">
                    {Number(c.raised_amount).toLocaleString("en")} / {Number(c.goal_amount).toLocaleString("en")} {c.currency} ({pct}%)
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-border bg-card p-5">
        <h2 className="font-bold mb-3">4. مبلغ التبرع</h2>
        <div className="flex flex-wrap gap-2 mb-3">
          {AMOUNTS.map((a) => (
            <button key={a} onClick={() => setAmount(a)}
              className={`rounded-lg border px-4 py-2 text-sm font-semibold ${amount === a ? "border-primary bg-primary/10 text-primary" : "border-input hover:bg-accent"}`}>
              {a.toLocaleString("en")}
            </button>
          ))}
          <input type="number" min={1} value={amount} onChange={(e) => setAmount(Number(e.target.value))}
            className="w-32 rounded-lg border border-input bg-background px-3 py-2 text-sm" />
        </div>

        <label className="mb-2 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} />
          تبرّع باسم مجهول
        </label>
        {!anonymous && (
          <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} maxLength={100}
            placeholder="الاسم الظاهر (اختياري)"
            className="mb-2 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" />
        )}
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={2} maxLength={400}
          placeholder="رسالة للأسرة (اختياري)"
          className="mb-3 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" />

        {user ? (
          <button disabled={m.isPending || !campaignId} onClick={() => m.mutate()}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-50">
            <HeartHandshakeIcon className="h-4 w-4" /> {m.isPending ? "..." : "تأكيد التبرع"}
          </button>
        ) : (
          <Link to="/auth" className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground">
            سجّل الدخول لإتمام التبرع
          </Link>
        )}
        <p className="mt-3 text-xs text-muted-foreground">
          يُسجَّل التبرع كتعهّد مرتبط بالحالة المختارة، ويُحدَّث أثره على صفحة الحملة بعد التحصيل.
        </p>
      </section>
    </div>
  );
}
