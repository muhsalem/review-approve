import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions, useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast, Toaster } from "sonner";
import { useState } from "react";
import { SparklesIcon, HistoryIcon, ShieldCheckIcon, GaugeIcon, RouteIcon, FilterIcon, DownloadIcon, LinkIcon, CoinsIcon } from "lucide-react";
import { listAdminApplications, setApplicationStatus, getDecisionHistory, autoLinkDonations, getCaseFunding } from "@/lib/admin.functions";
import { triageApplication } from "@/lib/ai-triage.functions";
import { saveHsiAssessment, advanceCaseStage, getCaseFile, listPrograms } from "@/lib/cases.functions";
import { HSI_FACTORS, CASE_STAGES, bandInfo, computeHsi, stageLabel, type HsiBand } from "@/lib/hsi";


const qo = queryOptions({ queryKey: ["admin", "applications"], queryFn: () => listAdminApplications() });

export const Route = createFileRoute("/_authenticated/admin/applications")({
  ssr: false,
  loader: ({ context }) => context.queryClient.ensureQueryData(qo),
  component: AdminApps,
});

const NEED_TYPES = [
  { key: "build", label: "بناء" },
  { key: "renovation", label: "ترميم" },
  { key: "rent_sponsorship", label: "كفالة إيجار" },
  { key: "disaster_relief", label: "إغاثة/أثاث طارئ" },
  { key: "islamic_finance", label: "تمويل إسلامي" },
  { key: "other", label: "أخرى" },
];

const BANDS: HsiBand[] = ["emergency", "critical", "high", "medium", "low"];

function toCsv(rows: any[]) {
  const cols: Array<[string, string]> = [
    ["id", "المعرّف"], ["full_name", "الاسم"], ["country", "الدولة"], ["city", "المدينة"],
    ["need_type", "نوع الطلب"], ["program", "البرنامج"], ["requested_amount", "المبلغ"],
    ["currency", "العملة"], ["status", "الحالة"], ["case_stage", "مرحلة الحالة"],
    ["hsi_score", "درجة HSI"], ["hsi_band", "تصنيف HSI"], ["sla_due_at", "استحقاق SLA"],
    ["created_at", "تاريخ الطلب"],
  ];
  const esc = (v: any) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = [cols.map((c) => esc(c[1])).join(",")];
  for (const r of rows) {
    lines.push(cols.map(([k]) => esc(k === "program" ? r.programs?.name : r[k])).join(","));
  }
  return "\uFEFF" + lines.join("\n");
}

function AdminApps() {
  const { data } = useSuspenseQuery(qo);
  const programsFn = useServerFn(listPrograms);
  const programsQ = useQuery({ queryKey: ["programs"], queryFn: () => programsFn() });
  const fundingFn = useServerFn(getCaseFunding);
  const autoLinkFn = useServerFn(autoLinkDonations);
  const qcRoot = useQueryClient();
  const fundingQ = useQuery({ queryKey: ["case-funding"], queryFn: () => fundingFn() });
  const autoLink = useMutation({
    mutationFn: () => autoLinkFn(),
    onSuccess: (r: any) => {
      toast.success(`تم ربط ${r.linked} تبرعاً بالحالات المعتمدة`);
      qcRoot.invalidateQueries({ queryKey: ["case-funding"] });
    },
    onError: (e: any) => toast.error(e.message ?? "تعذّر الربط"),
  });
  const [program, setProgram] = useState("");
  const [stage, setStage] = useState("");
  const [band, setBand] = useState("");
  const [need, setNeed] = useState("");
  const [minScore, setMinScore] = useState("");

  const rows = (data as any[]).filter((a) => {
    if (program && a.program_id !== program) return false;
    if (stage && (a.case_stage ?? "intake") !== stage) return false;
    if (band && a.hsi_band !== band) return false;
    if (need && a.need_type !== need) return false;
    if (minScore && Number(a.hsi_score ?? 0) < Number(minScore)) return false;
    return true;
  });

  const exportCsv = () => {
    const blob = new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `applications-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const reset = () => { setProgram(""); setStage(""); setBand(""); setNeed(""); setMinScore(""); };

  return (
    <div>
      <Toaster richColors position="top-center" />
      <h1 className="text-2xl font-black mb-4">طلبات المساعدة</h1>
      <p className="text-sm text-muted-foreground mb-4">
        كل قرار يتطلب تبريراً مكتوباً (≥ 5 أحرف) يُحفظ في سجل التدقيق. تقييمات الذكاء الاصطناعي تُخزَّن كاملةً مع النموذج والمُدخل والمخرج للرجوع إليها لاحقاً.
      </p>

      <div className="mb-4 rounded-2xl border border-border bg-card p-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-bold">
          <FilterIcon className="h-4 w-4" /> فلترة الحالات
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          <select value={program} onChange={(e) => setProgram(e.target.value)} className="rounded-lg border border-input bg-background px-3 py-2 text-sm">
            <option value="">كل البرامج</option>
            {(programsQ.data ?? []).map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <select value={stage} onChange={(e) => setStage(e.target.value)} className="rounded-lg border border-input bg-background px-3 py-2 text-sm">
            <option value="">كل المراحل</option>
            {CASE_STAGES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
          <select value={band} onChange={(e) => setBand(e.target.value)} className="rounded-lg border border-input bg-background px-3 py-2 text-sm">
            <option value="">كل تصنيفات HSI</option>
            {BANDS.map((b) => <option key={b} value={b}>{bandInfo(b).label}</option>)}
          </select>
          <select value={need} onChange={(e) => setNeed(e.target.value)} className="rounded-lg border border-input bg-background px-3 py-2 text-sm">
            <option value="">كل أنواع الطلب</option>
            {NEED_TYPES.map((n) => <option key={n.key} value={n.key}>{n.label}</option>)}
          </select>
          <input
            type="number" min={0} max={100} value={minScore} onChange={(e) => setMinScore(e.target.value)}
            placeholder="أدنى درجة HSI"
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
          />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">النتائج: {rows.length} من {data.length}</span>
          <button onClick={reset} className="rounded-md border border-input px-3 py-1.5 text-sm hover:bg-accent">إعادة ضبط</button>
          <button onClick={() => autoLink.mutate()} disabled={autoLink.isPending} className="inline-flex items-center gap-1.5 rounded-md border border-input px-3 py-1.5 text-sm font-medium hover:bg-accent disabled:opacity-50">
            <LinkIcon className="h-3.5 w-3.5" /> ربط التبرعات بالحالات المعتمدة
          </button>
          <button onClick={exportCsv} disabled={rows.length === 0} className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground disabled:opacity-50">
            <DownloadIcon className="h-3.5 w-3.5" /> تصدير CSV
          </button>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="text-muted-foreground">لا توجد طلبات مطابقة.</p>
      ) : (
        <ul className="space-y-3">{rows.map((a) => <Row key={a.id} a={a} funding={(fundingQ.data as any)?.[a.id]} />)}</ul>
      )}
    </div>
  );
}

function Row({ a, funding }: { a: any; funding?: { total: number; currency: string; count: number } }) {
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
          {funding && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/10 px-2 py-0.5 text-xs font-semibold text-emerald-700">
              <CoinsIcon className="h-3 w-3" /> تمويل مرتبط: {funding.total.toLocaleString("en")} {funding.currency} ({funding.count})
            </span>
          )}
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
          {ai.reason && <p className="mb-2"><b>سبب الترتيب المبدئي:</b> {ai.reason}</p>}
          {Array.isArray(ai.missing_data) && ai.missing_data.length > 0 && (
            <div className="mb-2 rounded-md border border-border bg-background p-2 text-xs">
              <b>بيانات ناقصة يجب استكمالها:</b>
              <ul className="mt-1 list-disc ps-5">{ai.missing_data.map((m: string) => <li key={m}>{m}</li>)}</ul>
            </div>
          )}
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

function HsiPanel({ applicationId }: { applicationId: string }) {
  const qc = useQueryClient();
  const save = useServerFn(saveHsiAssessment);
  const [open, setOpen] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [notes, setNotes] = useState("");

  const complete = HSI_FACTORS.every((f) => answers[f.key] !== undefined);
  const preview = complete ? computeHsi(answers) : null;

  const m = useMutation({
    mutationFn: () => save({ data: { application_id: applicationId, answers, notes: notes || undefined } }),
    onSuccess: (r: any) => {
      toast.success(`تم احتساب المؤشر: ${r.score} (${bandInfo(r.band).label})`);
      setOpen(false);
      qc.invalidateQueries({ queryKey: ["admin", "applications"] });
      qc.invalidateQueries({ queryKey: ["case-file", applicationId] });
    },
    onError: (e: any) => toast.error(e.message ?? "تعذّر الحفظ"),
  });

  return (
    <div className="mb-3">
      <button onClick={() => setOpen((v) => !v)} className="inline-flex items-center gap-1.5 rounded-md border border-input px-3 py-1.5 text-sm hover:bg-accent">
        <GaugeIcon className="h-3.5 w-3.5" /> {open ? "إغلاق مؤشر الأمن السكني" : "تقييم مؤشر الأمن السكني (HSI)"}
      </button>
      {open && (
        <div className="mt-3 rounded-xl border border-border bg-muted/30 p-3 space-y-3">
          {HSI_FACTORS.map((f) => (
            <div key={f.key}>
              <div className="mb-1 text-xs font-semibold">{f.label} <span className="text-muted-foreground">(وزن {f.weight})</span></div>
              <select
                value={answers[f.key] ?? ""}
                onChange={(e) => setAnswers((s) => ({ ...s, [f.key]: Number(e.target.value) }))}
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="" disabled>اختر…</option>
                {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          ))}
          <textarea
            value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} maxLength={2000}
            placeholder="ملاحظات الزيارة الميدانية (اختياري)"
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
          />
          <div className="flex flex-wrap items-center gap-3">
            <button
              disabled={!complete || m.isPending}
              onClick={() => m.mutate()}
              className="rounded-md bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground disabled:opacity-50"
            >
              {m.isPending ? "..." : "حفظ التقييم"}
            </button>
            {preview && (
              <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${bandInfo(preview.band as HsiBand).className}`}>
                الدرجة المتوقعة {preview.score} · {bandInfo(preview.band as HsiBand).label} · SLA {bandInfo(preview.band as HsiBand).slaDays} يوم
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function StagePanel({ applicationId, current }: { applicationId: string; current: string }) {
  const qc = useQueryClient();
  const advance = useServerFn(advanceCaseStage);
  const caseFileFn = useServerFn(getCaseFile);
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState(current);
  const [note, setNote] = useState("");

  const caseFile = useQuery({
    queryKey: ["case-file", applicationId],
    queryFn: () => caseFileFn({ data: { application_id: applicationId } }),
    enabled: open,
  });

  const m = useMutation({
    mutationFn: () => {
      if (note.trim().length < 5) throw new Error("التبرير مطلوب (5 أحرف على الأقل)");
      return advance({ data: { application_id: applicationId, to_stage: stage as any, note: note.trim() } });
    },
    onSuccess: () => {
      toast.success("تم تحديث مرحلة الحالة مع التبرير");
      setNote("");
      qc.invalidateQueries({ queryKey: ["admin", "applications"] });
      qc.invalidateQueries({ queryKey: ["case-file", applicationId] });
    },
    onError: (e: any) => toast.error(e.message ?? "خطأ"),
  });

  return (
    <div className="mb-3">
      <button onClick={() => setOpen((v) => !v)} className="inline-flex items-center gap-1.5 rounded-md border border-input px-3 py-1.5 text-sm hover:bg-accent">
        <RouteIcon className="h-3.5 w-3.5" /> {open ? "إغلاق ملف الحالة" : "دورة حياة الحالة"}
      </button>
      {open && (
        <div className="mt-3 rounded-xl border border-border bg-muted/30 p-3 space-y-3">
          <div className="grid gap-2 md:grid-cols-2">
            <select value={stage} onChange={(e) => setStage(e.target.value)} className="rounded-lg border border-input bg-background px-3 py-2 text-sm">
              {CASE_STAGES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
            </select>
            <input
              value={note} onChange={(e) => setNote(e.target.value)} maxLength={2000}
              placeholder="سبب الانتقال للمرحلة (إلزامي)"
              className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
            />
          </div>
          <button disabled={m.isPending} onClick={() => m.mutate()} className="rounded-md bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground disabled:opacity-50">
            {m.isPending ? "..." : "تحديث المرحلة"}
          </button>

          <div className="pt-2">
            <div className="text-xs font-bold mb-2">سجل المراحل وتقييمات المؤشر</div>
            {caseFile.isLoading && <div className="text-xs text-muted-foreground">جارِ التحميل…</div>}
            {caseFile.data && (
              <ol className="space-y-2 text-xs">
                {[
                  ...caseFile.data.events.map((e: any) => ({ at: e.created_at, kind: "stage" as const, e })),
                  ...caseFile.data.assessments.map((h: any) => ({ at: h.created_at, kind: "hsi" as const, h })),
                ]
                  .sort((x, y) => (x.at < y.at ? 1 : -1))
                  .map((it, i) => (
                    <li key={i} className="rounded-lg border border-border bg-background p-2">
                      <div className="text-[10px] text-muted-foreground">{new Date(it.at).toLocaleString("ar")}</div>
                      {it.kind === "stage" ? (
                        <>
                          <div><b>مرحلة:</b> {it.e.from_stage ? stageLabel(it.e.from_stage) : "—"} → <b>{stageLabel(it.e.to_stage)}</b></div>
                          <div className="mt-1"><b>السبب:</b> {it.e.note}</div>
                        </>
                      ) : (
                        <>
                          <div><b>تقييم HSI:</b> {it.h.score} · {bandInfo(it.h.band as HsiBand).label}</div>
                          {it.h.notes && <div className="mt-1 text-muted-foreground">{it.h.notes}</div>}
                        </>
                      )}
                    </li>
                  ))}
                {caseFile.data.events.length === 0 && caseFile.data.assessments.length === 0 && (
                  <li className="text-muted-foreground">لا سجل بعد.</li>
                )}
              </ol>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
