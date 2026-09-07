import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast, Toaster } from "sonner";
import { BuildingIcon } from "lucide-react";
import { listAllVacancies, setVacancyStatus } from "@/lib/vacancies.functions";
import { OFFER_LABELS } from "@/routes/vacancies";

export const Route = createFileRoute("/_authenticated/admin/vacancies")({
  ssr: false,
  component: AdminVacancies,
});

const STATUSES = [
  { key: "approved", label: "اعتماد" },
  { key: "matched", label: "تمت المطابقة" },
  { key: "withdrawn", label: "سحب" },
  { key: "pending", label: "إعادة للمراجعة" },
] as const;

function AdminVacancies() {
  const fn = useServerFn(listAllVacancies);
  const q = useQuery({ queryKey: ["admin", "vacancies"], queryFn: () => fn() });
  const rows = (q.data ?? []) as any[];

  return (
    <div>
      <Toaster richColors position="top-center" />
      <h1 className="mb-2 flex items-center gap-2 text-2xl font-black">
        <BuildingIcon className="h-6 w-6" /> بنك الوحدات الشاغرة
      </h1>
      <p className="mb-6 text-sm text-muted-foreground">
        راجع الوحدات المسجّلة واعتمدها لتظهر للعامة. كل تغيير حالة يتطلب تبريراً يُحفظ في سجل القرارات.
      </p>
      {q.isLoading ? (
        <p className="text-sm text-muted-foreground">جارٍ التحميل…</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">لا توجد وحدات مسجّلة بعد.</p>
      ) : (
        <ul className="space-y-3">{rows.map((v) => <VacancyRow key={v.id} v={v} />)}</ul>
      )}
    </div>
  );
}

function VacancyRow({ v }: { v: any }) {
  const qc = useQueryClient();
  const setStatus = useServerFn(setVacancyStatus);
  const [reason, setReason] = useState("");

  const m = useMutation({
    mutationFn: (status: any) => {
      if (reason.trim().length < 5) throw new Error("التبرير مطلوب (5 أحرف على الأقل)");
      return setStatus({ data: { id: v.id, status, reason: reason.trim() } });
    },
    onSuccess: () => {
      toast.success("تم تحديث حالة الوحدة");
      setReason("");
      qc.invalidateQueries({ queryKey: ["admin", "vacancies"] });
      qc.invalidateQueries({ queryKey: ["vacancies"] });
    },
    onError: (e: any) => toast.error(e.message ?? "خطأ"),
  });

  return (
    <li className="rounded-2xl border border-border bg-card p-5">
      <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="font-bold">{v.unit_type} · {v.rooms} غرفة — {v.governorate}{v.city ? ` / ${v.city}` : ""}</div>
          <div className="text-xs text-muted-foreground">
            {OFFER_LABELS[v.offer_type] ?? v.offer_type}
            {v.monthly_rent ? ` · ${Number(v.monthly_rent).toLocaleString("en")} ${v.currency}` : " · بدون مقابل"}
            {v.contact_phone ? ` · تواصل: ${v.contact_phone}` : ""}
          </div>
        </div>
        <span className="rounded-full bg-muted px-2 py-0.5 text-xs">{v.status}</span>
      </div>
      {v.notes && <p className="mb-3 whitespace-pre-wrap text-sm text-foreground/80">{v.notes}</p>}
      <input
        value={reason} onChange={(e) => setReason(e.target.value)}
        placeholder="سبب القرار (إلزامي)"
        className="mb-2 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
      />
      <div className="flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <button key={s.key} onClick={() => m.mutate(s.key)} disabled={m.isPending}
            className="rounded-md border border-input px-3 py-1.5 text-sm font-medium hover:bg-accent disabled:opacity-50">
            {s.label}
          </button>
        ))}
      </div>
    </li>
  );
}
