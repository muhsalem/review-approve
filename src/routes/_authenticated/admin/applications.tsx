import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast, Toaster } from "sonner";
import { useState } from "react";
import { SparklesIcon } from "lucide-react";
import { listAdminApplications, setApplicationStatus } from "@/lib/admin.functions";
import { triageApplication } from "@/lib/ai-triage.functions";

const qo = queryOptions({ queryKey: ["admin", "applications"], queryFn: () => listAdminApplications() });

export const Route = createFileRoute("/_authenticated/admin/applications")({
  ssr: false,
  loader: ({ context }) => context.queryClient.ensureQueryData(qo),
  component: AdminApps,
});

function AdminApps() {
  const { data } = useSuspenseQuery(qo);
  return (
    <div>
      <Toaster richColors position="top-center" />
      <h1 className="text-2xl font-black mb-4">طلبات المساعدة</h1>
      {data.length === 0 ? (
        <p className="text-muted-foreground">لا توجد طلبات.</p>
      ) : (
        <ul className="space-y-3">{data.map((a) => <Row key={a.id} a={a} />)}</ul>
      )}
    </div>
  );
}

function Row({ a }: { a: any }) {
  const qc = useQueryClient();
  const setStatus = useServerFn(setApplicationStatus);
  const [notes, setNotes] = useState(a.reviewer_notes ?? "");
  const m = useMutation({
    mutationFn: (status: any) => setStatus({ data: { id: a.id, status, reviewer_notes: notes || undefined } }),
    onSuccess: () => { toast.success("تم التحديث"); qc.invalidateQueries({ queryKey: ["admin", "applications"] }); },
    onError: (e: any) => toast.error(e.message ?? "خطأ"),
  });

  return (
    <li className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
        <div>
          <div className="font-bold">{a.full_name} <span className="text-xs text-muted-foreground">— {a.country}{a.city ? ` / ${a.city}` : ""}</span></div>
          <div className="text-xs text-muted-foreground">{a.need_type} · طلب {a.requested_amount ? `${Number(a.requested_amount).toLocaleString("en")} ${a.currency}` : "—"}</div>
        </div>
        <span className="rounded-full bg-muted px-2 py-0.5 text-xs">{a.status}</span>
      </div>
      <p className="text-sm text-foreground/80 whitespace-pre-wrap mb-3">{a.situation}</p>
      <textarea
        value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} maxLength={2000}
        placeholder="ملاحظات المراجع (اختياري)"
        className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm mb-2"
      />
      <div className="flex flex-wrap gap-2">
        <button disabled={m.isPending} onClick={() => m.mutate("under_review")} className="rounded-md border border-input px-3 py-1.5 text-sm hover:bg-accent">قيد المراجعة</button>
        <button disabled={m.isPending} onClick={() => m.mutate("approved")} className="rounded-md bg-primary text-primary-foreground px-3 py-1.5 text-sm hover:opacity-90">اعتماد</button>
        <button disabled={m.isPending} onClick={() => m.mutate("rejected")} className="rounded-md border border-destructive text-destructive px-3 py-1.5 text-sm hover:bg-destructive/10">رفض</button>
      </div>
    </li>
  );
}
