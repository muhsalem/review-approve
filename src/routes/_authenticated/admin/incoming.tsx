import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQueryClient, useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { useState } from "react";
import { Sparkles, Inbox, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { listIncoming, summarizeIncoming } from "@/lib/incoming-triage.functions";
import { priorityRank, type IncomingPriority } from "@/lib/incoming-triage";

const options = queryOptions({ queryKey: ["incoming"], queryFn: () => listIncoming() });
export const Route = createFileRoute("/_authenticated/admin/incoming")({
  head: () => ({ meta: [
    { title: "التبرعات والاستفسارات | مَأوَى" },
    { name: "description", content: "ملخصات الطلبات الواردة وترتيب المتابعة لفريق مأوى." },
    { property: "og:title", content: "التبرعات والاستفسارات | مَأوَى" },
    { property: "og:description", content: "متابعة الوارد مع مراجعة بشرية للقرارات المالية." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(options),
  component: IncomingPage,
});

const priorities: Record<IncomingPriority, string> = { high: "عالية", medium: "متوسطة", low: "منخفضة" };

function IncomingPage() {
  const { data } = useSuspenseQuery(options);
  const client = useQueryClient();
  const run = useServerFn(summarizeIncoming);
  const [kind, setKind] = useState("all");
  const [priority, setPriority] = useState("all");
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const mutation = useMutation({
    mutationFn: (variables: { data: { id: string; kind: "donation" | "message" } }) => run(variables),
    retry: false,
    onSuccess: () => client.invalidateQueries({ queryKey: ["incoming"] }),
  });
  const rows = [
    ...data.donations.map((d) => ({ id: d.id, kind: "donation" as const, title: d.campaigns?.title ?? "تبرع عام", message: d.message ?? "", status: d.status, created_at: d.created_at, amount: `${d.amount.toLocaleString("ar-EG")} ${d.currency}` })),
    ...data.messages.map((c) => ({ id: c.id, kind: "message" as const, title: c.subject ?? "استفسار", message: c.message, status: c.status, created_at: c.created_at, amount: null })),
  ].map((r) => ({ ...r, assessments: data.summaries.filter((s) => s.donation_id === r.id || s.contact_message_id === r.id) }))
    .filter((r) => (kind === "all" || r.kind === kind) && (priority === "all" || r.assessments[0]?.priority === priority || (priority === "unread" && !r.assessments.length)) && `${r.title} ${r.message}`.includes(search))
    .sort((a, b) => (priorityRank[a.assessments[0]?.priority as IncomingPriority] ?? 3) - (priorityRank[b.assessments[0]?.priority as IncomingPriority] ?? 3) || b.created_at.localeCompare(a.created_at));

  return <section dir="rtl" className="space-y-6">
    <div><h1 className="text-2xl font-bold">التبرعات والاستفسارات</h1><p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground"><ShieldCheck className="size-4 shrink-0" />كل قرار مالي يحتاج مراجعة بشرية</p></div>
    <div className="flex flex-wrap gap-3">
      <input aria-label="بحث في الوارد" placeholder="بحث في الوارد" value={search} onChange={(e) => setSearch(e.target.value)} className="min-w-0 flex-1 rounded-md border border-input bg-background px-3 py-2" />
      <select aria-label="نوع الوارد" value={kind} onChange={(e) => setKind(e.target.value)} className="rounded-md border border-input bg-background px-3 py-2"><option value="all">كل الوارد</option><option value="donation">التبرعات والتعهدات</option><option value="message">الاستفسارات</option></select>
      <select aria-label="الأولوية" value={priority} onChange={(e) => setPriority(e.target.value)} className="rounded-md border border-input bg-background px-3 py-2"><option value="all">كل الأولويات</option><option value="high">عالية</option><option value="medium">متوسطة</option><option value="low">منخفضة</option><option value="unread">لم يُلخّص بعد</option></select>
    </div>
    {mutation.isError && <p role="alert" className="text-destructive">{mutation.error.message}</p>}
    {!rows.length && <div className="py-16 text-center text-muted-foreground"><Inbox className="mx-auto mb-3 size-8" />لا توجد عناصر مطابقة</div>}
    <div className="space-y-4">{rows.map((r) => {
      const latest = r.assessments[0];
      return <article key={r.id} className="rounded-lg border border-border bg-card p-5 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><p className="text-sm text-muted-foreground">{r.kind === "donation" ? "تبرع / تعهد" : "استفسار"} · {new Date(r.created_at).toLocaleDateString("ar-EG")}</p><h2 className="font-bold break-words">{r.title}</h2>{r.amount && <p>{r.amount}</p>}</div><Button variant="outline" disabled={mutation.isPending} onClick={() => mutation.mutate({ data: { id: r.id, kind: r.kind } })}><Sparkles />{mutation.isPending && mutation.variables?.data.id === r.id ? "جارٍ التلخيص…" : latest ? "تحديث الملخص" : "تلخيص وترتيب"}</Button></div>
        {latest && <div className="border-s-2 border-primary ps-3 space-y-2"><p className="font-semibold text-primary">أولوية مبدئية: {priorities[latest.priority as IncomingPriority]}</p><p className="break-words">{latest.summary}</p><p className="text-sm break-words"><strong>سبب الترتيب: </strong>{latest.reason}</p><p className="text-xs text-muted-foreground">{new Date(latest.created_at).toLocaleString("ar-EG")}</p></div>}
        <details><summary className="cursor-pointer text-sm text-muted-foreground">النص الأصلي</summary><p className="mt-2 whitespace-pre-wrap break-words text-sm">{r.message || "لا توجد رسالة مرفقة"}</p></details>
        {r.assessments.length > 1 && <><Button variant="ghost" size="sm" onClick={() => setExpanded(expanded === r.id ? null : r.id)}>سجل الملخصات ({r.assessments.length})</Button>{expanded === r.id && r.assessments.slice(1).map((s) => <div key={s.id} className="border-t border-border pt-3 text-sm space-y-1"><p>{new Date(s.created_at).toLocaleString("ar-EG")}</p><p>{s.summary}</p><p>سبب الترتيب: {s.reason}</p></div>)}</>}
      </article>;
    })}</div>
  </section>;
}