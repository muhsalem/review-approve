import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions, useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast, Toaster } from "sonner";
import { useState } from "react";
import { SparklesIcon, HistoryIcon, ShieldCheckIcon, GaugeIcon, RouteIcon } from "lucide-react";
import { listAdminApplications, setApplicationStatus, getDecisionHistory } from "@/lib/admin.functions";
import { triageApplication } from "@/lib/ai-triage.functions";
import { saveHsiAssessment, advanceCaseStage, getCaseFile } from "@/lib/cases.functions";
import { HSI_FACTORS, CASE_STAGES, bandInfo, computeHsi, stageLabel, type HsiBand } from "@/lib/hsi";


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
      <p className="text-sm text-muted-foreground mb-4">
        كل قرار يتطلب تبريراً مكتوباً (≥ 5 أحرف) يُحفظ في سجل التدقيق. تقييمات الذكاء الاصطناعي تُخزَّن كاملةً مع النموذج والمُدخل والمخرج للرجوع إليها لاحقاً.
      </p>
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
  const triageFn = useServerFn(triageApplication);
  const historyFn = useServerFn(getDecisionHistory);
  const [notes, setNotes] = useState(a.reviewer_notes ?? "");
  const [reason, setReason] = useState("");
  const [ai, setAi] = useState<any>(null);
  const [showHistory, setShowHistory] = useState(false);

  const history = useQuery({
    queryKey: ["decision-history", "application", a.id],
    queryFn: () => historyFn({ data: { entity_type: "application", entity_id: a.id } }),
    enabled: showHistory,
  });

  const m = useMutation({
    mutationFn: (status: any) => {
      if (reason.trim().length < 5) throw new Error("التبرير مطلوب (5 أحرف على الأقل)");
      return setStatus({ data: {
        id: a.id, status, reason: reason.trim(),
        reviewer_notes: notes || undefined,
        ai_assessment_id: ai?.assessment_id,
      } });
    },
    onSuccess: () => {
      toast.success("تم تسجيل القرار مع التبرير");
      setReason("");
      qc.invalidateQueries({ queryKey: ["admin", "applications"] });
      qc.invalidateQueries({ queryKey: ["decision-history", "application", a.id] });
    },
    onError: (e: any) => toast.error(e.message ?? "خطأ"),
  });

  const triage = useMutation({
    mutationFn: () => triageFn({ data: { application_id: a.id } }),
    onSuccess: (r) => { setAi(r); toast.success("تم التقييم الذكي وحُفظ في السجل"); },
    onError: (e: any) => toast.error(e.message ?? "تعذّر التقييم"),
  });

  return (
    <li className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
        <div>
          <div className="font-bold">{a.full_name} <span className="text-xs text-muted-foreground">— {a.country}{a.city ? ` / ${a.city}` : ""}</span></div>
          <div className="text-xs text-muted-foreground">
            {a.programs?.name ?? a.need_type} · طلب {a.requested_amount ? `${Number(a.requested_amount).toLocaleString("en")} ${a.currency}` : "—"}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {a.hsi_band && (
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${bandInfo(a.hsi_band as HsiBand).className}`}>
              HSI {a.hsi_score} · {bandInfo(a.hsi_band as HsiBand).label}
            </span>
          )}
          {a.sla_due_at && (
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs">
              استحقاق {new Date(a.sla_due_at).toLocaleDateString("ar")}
            </span>
          )}
          <span className="rounded-full bg-secondary px-2 py-0.5 text-xs">{stageLabel(a.case_stage ?? "intake")}</span>
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs">{a.status}</span>
        </div>
      </div>
      <p className="text-sm text-foreground/80 whitespace-pre-wrap mb-3">{a.situation}</p>

      <HsiPanel applicationId={a.id} />
      <StagePanel applicationId={a.id} current={a.case_stage ?? "intake"} />


      {ai && (
        <div className="mb-3 rounded-xl border border-primary/30 bg-primary/5 p-3 text-sm">
          <div className="flex items-center gap-2 font-semibold text-primary mb-1">
            <SparklesIcon className="h-4 w-4" /> تقييم الذكاء الاصطناعي
            <span className="text-[10px] font-normal text-muted-foreground">
              (google/gemini-2.5-flash · مُخزَّن #{ai.assessment_id?.slice(0, 8)})
            </span>
          </div>
          <div className="text-xs text-muted-foreground mb-2">
            الأولوية: <b>{ai.priority}</b> · الدرجة: <b>{ai.score}/100</b> · التوصية: <b>{ai.recommendation}</b>
          </div>
          <p className="mb-2"><b>التبرير:</b> {ai.summary}</p>
          {Array.isArray(ai.red_flags) && ai.red_flags.length > 0 && (
            <div className="text-xs text-destructive mb-1">⚠︎ إشارات تحذير: {ai.red_flags.join(" · ")}</div>
          )}
          {Array.isArray(ai.next_steps) && ai.next_steps.length > 0 && (
            <div className="text-xs text-muted-foreground">الخطوات المقترحة: {ai.next_steps.join(" · ")}</div>
          )}
          <div className="mt-2 text-[10px] text-muted-foreground flex items-center gap-1">
            <ShieldCheckIcon className="h-3 w-3" /> هذه توصية إرشادية — القرار النهائي وتبريره مسؤولية المراجع البشري.
          </div>
        </div>
      )}

      <label className="block text-xs font-semibold mb-1">التبرير (إلزامي، يُسجَّل في سجل التدقيق) *</label>
      <textarea
        value={reason} onChange={(e) => setReason(e.target.value)} rows={2} maxLength={2000}
        placeholder="سبب القبول أو الرفض أو تغيير الحالة…"
        className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm mb-2"
      />
      <label className="block text-xs font-semibold mb-1">ملاحظات المراجع (اختياري)</label>
      <textarea
        value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} maxLength={2000}
        placeholder="ملاحظات داخلية"
        className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm mb-2"
      />

      <div className="flex flex-wrap gap-2">
        <button disabled={triage.isPending} onClick={() => triage.mutate()} className="inline-flex items-center gap-1.5 rounded-md border border-primary/40 text-primary px-3 py-1.5 text-sm hover:bg-primary/5">
          <SparklesIcon className="h-3.5 w-3.5" /> {triage.isPending ? "..." : "تقييم ذكي"}
        </button>
        <button onClick={() => setShowHistory((v) => !v)} className="inline-flex items-center gap-1.5 rounded-md border border-input px-3 py-1.5 text-sm hover:bg-accent">
          <HistoryIcon className="h-3.5 w-3.5" /> {showHistory ? "إخفاء السجل" : "سجل القرارات"}
        </button>
        <button disabled={m.isPending} onClick={() => m.mutate("under_review")} className="rounded-md border border-input px-3 py-1.5 text-sm hover:bg-accent">قيد المراجعة</button>
        <button disabled={m.isPending} onClick={() => m.mutate("approved")} className="rounded-md bg-primary text-primary-foreground px-3 py-1.5 text-sm hover:opacity-90">اعتماد</button>
        <button disabled={m.isPending} onClick={() => m.mutate("rejected")} className="rounded-md border border-destructive text-destructive px-3 py-1.5 text-sm hover:bg-destructive/10">رفض</button>
      </div>

      {showHistory && (
        <div className="mt-4 rounded-xl border border-border bg-muted/30 p-3">
          <div className="text-xs font-bold mb-2">سجل التغييرات</div>
          {history.isLoading && <div className="text-xs text-muted-foreground">جارِ التحميل…</div>}
          {history.data && (
            <Timeline decisions={history.data.decisions} assessments={history.data.assessments} />
          )}
        </div>
      )}
    </li>
  );
}

function Timeline({ decisions, assessments }: { decisions: any[]; assessments: any[] }) {
  const items = [
    ...decisions.map((d) => ({ kind: "decision" as const, at: d.created_at, d })),
    ...assessments.map((a) => ({ kind: "ai" as const, at: a.created_at, a })),
  ].sort((x, y) => (x.at < y.at ? 1 : -1));

  if (items.length === 0) return <div className="text-xs text-muted-foreground">لا سجل بعد.</div>;

  return (
    <ol className="space-y-2 text-xs">
      {items.map((it, i) => (
        <li key={i} className="rounded-lg border border-border bg-background p-2">
          <div className="text-[10px] text-muted-foreground">{new Date(it.at).toLocaleString("ar")}</div>
          {it.kind === "decision" ? (
            <>
              <div>
                <b>قرار:</b> {it.d.from_status ?? "—"} → <b>{it.d.to_status}</b>
              </div>
              <div className="mt-1"><b>التبرير:</b> {it.d.reason}</div>
              {it.d.metadata?.reviewer_notes && (
                <div className="mt-1 text-muted-foreground">ملاحظات: {it.d.metadata.reviewer_notes}</div>
              )}
              {it.d.ai_assessment_id && (
                <div className="mt-1 text-[10px] text-primary">↳ مبنيّ على تقييم AI #{it.d.ai_assessment_id.slice(0, 8)}</div>
              )}
            </>
          ) : (
            <>
              <div className="flex items-center gap-1 text-primary">
                <SparklesIcon className="h-3 w-3" /> <b>تقييم AI</b> · {it.a.model}
              </div>
              <div>الأولوية: <b>{it.a.priority}</b> · الدرجة: <b>{it.a.score}</b> · التوصية: <b>{it.a.recommendation}</b></div>
              <div className="mt-1">{it.a.summary}</div>
              {Array.isArray(it.a.red_flags) && it.a.red_flags.length > 0 && (
                <div className="mt-1 text-destructive">⚠︎ {it.a.red_flags.join(" · ")}</div>
              )}
            </>
          )}
        </li>
      ))}
    </ol>
  );
}
