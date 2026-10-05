import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { toast, Toaster } from "sonner";
import { PackageIcon } from "lucide-react";
import { listResourceAllocations, setResourceAllocationStatus } from "@/lib/partners.functions";
import { RESOURCE_KIND_LABELS, RESOURCE_STATUS_LABELS } from "./partners";

export const Route = createFileRoute("/_authenticated/admin/resources")({
  ssr: false,
  component: AdminResources,
});

function AdminResources() {
  const fn = useServerFn(listResourceAllocations);
  const q = useQuery({ queryKey: ["admin", "partner-resources"], queryFn: () => fn() });
  const rows = (q.data ?? []) as any[];

  const byPartner = useMemo(() => {
    const m: Record<string, { name: string; committed: number; allocated: number; delivered: number; currency: string; items: any[] }> = {};
    for (const r of rows) {
      const key = r.partner_id;
      m[key] ??= { name: r.partners_directory?.name ?? "—", committed: 0, allocated: 0, delivered: 0, currency: r.currency, items: [] };
      const v = Number(r.value_amount || 0);
      if (r.status !== "cancelled") m[key].committed += v;
      if (["reserved", "in_progress", "delivered", "verified"].includes(r.status)) m[key].allocated += v;
      if (["delivered", "verified"].includes(r.status)) m[key].delivered += v;
      m[key].items.push(r);
    }
    return Object.entries(m);
  }, [rows]);

  return (
    <div>
      <Toaster richColors position="top-center" />
      <h1 className="mb-2 flex items-center gap-2 text-2xl font-black"><PackageIcon className="h-6 w-6" /> توزيع موارد الشركاء</h1>
      <p className="mb-6 text-sm text-muted-foreground">ما التزم به كل شريك، وما خُصص، وما سُلّم، والوجهة المرتبطة. كل تغيير حالة يتطلب تبريراً.</p>
      {q.isLoading ? <p className="text-sm text-muted-foreground">جارٍ التحميل…</p>
        : byPartner.length === 0 ? <p className="text-sm text-muted-foreground">لا توجد موارد مسجّلة بعد. أضفها من ملف الشريك.</p>
        : (
          <div className="space-y-6">
            {byPartner.map(([id, p]) => (
              <section key={id} className="rounded-2xl border border-border bg-card p-5">
                <h2 className="mb-3 font-bold">{p.name}</h2>
                <div className="mb-4 grid grid-cols-3 gap-3 text-center">
                  <Box label="ملتزم به" v={p.committed} c={p.currency} />
                  <Box label="مخصّص" v={p.allocated} c={p.currency} />
                  <Box label="مُسلّم" v={p.delivered} c={p.currency} />
                </div>
                <ul className="space-y-2">{p.items.map((r) => <Row key={r.id} r={r} />)}</ul>
              </section>
            ))}
          </div>
        )}
    </div>
  );
}

function Box({ label, v, c }: { label: string; v: number; c: string }) {
  return <div className="rounded-xl bg-muted/40 p-3"><div className="text-lg font-black text-primary">{v.toLocaleString("en")} {c}</div><div className="text-xs text-muted-foreground">{label}</div></div>;
}

function Row({ r }: { r: any }) {
  const qc = useQueryClient();
  const set = useServerFn(setResourceAllocationStatus);
  const [reason, setReason] = useState("");
  const [status, setStatus] = useState(r.status);
  const m = useMutation({
    mutationFn: () => {
      if (reason.trim().length < 5) throw new Error("التبرير مطلوب (5 أحرف على الأقل)");
      return set({ data: { id: r.id, status, reason: reason.trim() } });
    },
    onSuccess: () => { toast.success("تم تحديث الحالة"); setReason(""); qc.invalidateQueries({ queryKey: ["admin", "partner-resources"] }); },
    onError: (e: any) => toast.error(e.message ?? "خطأ"),
  });
  return (
    <li className="rounded-lg border border-border p-3 text-sm">
      <div className="mb-2 flex flex-wrap justify-between gap-2">
        <span className="font-medium">{r.description}
          <span className="text-xs text-muted-foreground"> · {RESOURCE_KIND_LABELS[r.resource_kind]}
            {r.value_amount ? ` · ${Number(r.value_amount).toLocaleString("en")} ${r.currency}` : ""}
            {r.quantity ? ` · ${r.quantity} ${r.unit ?? ""}` : ""}
            {r.campaigns?.title ? ` · الوجهة: ${r.campaigns.title}` : ""}</span>
        </span>
        <span className="rounded-full bg-muted px-2 py-0.5 text-xs">{RESOURCE_STATUS_LABELS[r.status]}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border border-input bg-background px-2 py-1.5">
          {Object.entries(RESOURCE_STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="سبب التغيير (إلزامي)" className="flex-1 rounded-lg border border-input bg-background px-3 py-1.5" />
        <button onClick={() => m.mutate()} disabled={m.isPending} className="rounded-lg bg-primary px-3 py-1.5 font-semibold text-primary-foreground disabled:opacity-50">حفظ</button>
      </div>
    </li>
  );
}
