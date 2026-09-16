import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { toast, Toaster } from "sonner";
import { HardHatIcon, FileTextIcon, PlusIcon, BuildingIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import {
  listPartnersDirectory, getPartnerProfile, createPartner, setPartnerVerification,
  addPartnerDocument, getPartnerDocumentUrl, addPartnerPastProject,
  createResourceAllocation, listCsrRequests, approveCsrAsPartner,
} from "@/lib/partners.functions";

export const Route = createFileRoute("/_authenticated/admin/partners")({
  ssr: false,
  component: AdminPartners,
});

export const KIND_LABELS: Record<string, string> = {
  contractor: "مقاول",
  supplier: "مورّد",
  engineering_office: "مكتب هندسي",
  institutional_partner: "شريك مؤسسي",
  csr_company: "شركة CSR",
};
export const VERIFY_LABELS: Record<string, string> = {
  draft: "مسودة",
  under_review: "قيد المراجعة",
  verified: "موثّق",
  rejected: "مرفوض",
  suspended: "موقوف",
};
export const RESOURCE_KIND_LABELS: Record<string, string> = {
  financial: "مالي",
  in_kind: "عيني",
  professional: "مهني",
};
export const RESOURCE_STATUS_LABELS: Record<string, string> = {
  planned: "مخطط",
  reserved: "محجوز",
  in_progress: "قيد التنفيذ",
  delivered: "مسلّم",
  verified: "موثّق",
  cancelled: "ملغى",
};

const inputCls = "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm";

function AdminPartners() {
  const [tab, setTab] = useState<"partners" | "csr">("partners");
  return (
    <div>
      <Toaster richColors position="top-center" />
      <h1 className="mb-2 flex items-center gap-2 text-2xl font-black">
        <HardHatIcon className="h-6 w-6" /> المقاولون والشركاء
      </h1>
      <p className="mb-6 text-sm text-muted-foreground">
        ملفات المقاولين والموردين والشركاء المؤسسيين، مع ملفات التحقق والمشاريع السابقة وتخصيص الموارد. كل تغيير حالة يتطلب تبريراً يُحفظ في سجل القرارات.
      </p>
      <div className="mb-6 flex gap-2">
        <TabBtn active={tab === "partners"} onClick={() => setTab("partners")}>الشركاء</TabBtn>
        <TabBtn active={tab === "csr"} onClick={() => setTab("csr")}>طلبات CSR</TabBtn>
      </div>
      {tab === "partners" ? <PartnersTab /> : <CsrTab />}
    </div>
  );
}

function TabBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick}
      className={`rounded-lg px-4 py-2 text-sm font-semibold ${active ? "bg-primary text-primary-foreground" : "border border-input hover:bg-accent"}`}>
      {children}
    </button>
  );
}

function PartnersTab() {
  const qc = useQueryClient();
  const listFn = useServerFn(listPartnersDirectory);
  const q = useQuery({ queryKey: ["admin", "partners"], queryFn: () => listFn() });
  const rows = (q.data ?? []) as any[];

  const [search, setSearch] = useState("");
  const [kind, setKind] = useState("");
  const [status, setStatus] = useState("");
  const [openForm, setOpenForm] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);

  const filtered = useMemo(() => rows.filter((p) => {
    const t = `${p.name} ${p.governorate ?? ""} ${p.city ?? ""} ${(p.specializations ?? []).join(" ")}`.toLowerCase();
    return (!search || t.includes(search.toLowerCase()))
      && (!kind || p.kind === kind)
      && (!status || p.verification_status === status);
  }), [rows, search, kind, status]);

  const counts = useMemo(() => ({
    total: rows.length,
    verified: rows.filter((p) => p.verification_status === "verified").length,
    review: rows.filter((p) => p.verification_status === "under_review").length,
    suspended: rows.filter((p) => p.verification_status === "suspended").length,
  }), [rows]);

  return (
    <div>
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <KPI label="إجمالي الجهات" value={counts.total} />
        <KPI label="موثّق" value={counts.verified} />
        <KPI label="قيد المراجعة" value={counts.review} />
        <KPI label="موقوف" value={counts.suspended} />
      </div>

      <div className="mb-4 grid gap-2 md:grid-cols-4">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="بحث بالاسم أو التخصص أو الموقع" className={inputCls} />
        <select value={kind} onChange={(e) => setKind(e.target.value)} className={inputCls}>
          <option value="">كل الأنواع</option>
          {Object.entries(KIND_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputCls}>
          <option value="">كل حالات التحقق</option>
          {Object.entries(VERIFY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <button onClick={() => setOpenForm((o) => !o)} className="inline-flex items-center justify-center gap-1 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
          <PlusIcon className="h-4 w-4" /> جهة جديدة
        </button>
      </div>

      {openForm && <NewPartnerForm onDone={() => { setOpenForm(false); qc.invalidateQueries({ queryKey: ["admin", "partners"] }); }} />}

      {q.isLoading ? (
        <p className="text-sm text-muted-foreground">جارٍ التحميل…</p>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground">لا توجد جهات مطابقة.</p>
      ) : (
        <ul className="space-y-3">
          {filtered.map((p) => (
            <li key={p.id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="font-bold">{p.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {KIND_LABELS[p.kind] ?? p.kind}
                    {p.governorate ? ` · ${p.governorate}${p.city ? ` / ${p.city}` : ""}` : ""}
                    {p.experience_years ? ` · ${p.experience_years} سنة خبرة` : ""}
                  </div>
                  {(p.specializations ?? []).length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {p.specializations.map((s: string) => (
                        <span key={s} className="rounded-full bg-muted px-2 py-0.5 text-xs">{s}</span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs">{VERIFY_LABELS[p.verification_status] ?? p.verification_status}</span>
                  <button onClick={() => setSelected(selected === p.id ? null : p.id)} className="rounded-md border border-input px-3 py-1.5 text-sm hover:bg-accent">
                    {selected === p.id ? "إغلاق الملف" : "فتح الملف"}
                  </button>
                </div>
              </div>
              {selected === p.id && <PartnerProfile id={p.id} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function KPI({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4 text-center">
      <div className="text-2xl font-black text-primary">{value}</div>
      <div className="mt-1 text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

function NewPartnerForm({ onDone }: { onDone: () => void }) {
  const create = useServerFn(createPartner);
  const [f, setF] = useState({ name: "", kind: "contractor", contact_name: "", email: "", phone: "", governorate: "", city: "", specializations: "", experience_years: "", registration_number: "", tax_number: "", notes: "" });
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));

  const m = useMutation({
    mutationFn: () => create({
      data: {
        name: f.name.trim(),
        kind: f.kind as any,
        contact_name: f.contact_name.trim() || undefined,
        email: f.email.trim() || undefined,
        phone: f.phone.trim() || undefined,
        governorate: f.governorate.trim() || undefined,
        city: f.city.trim() || undefined,
        specializations: f.specializations.split(",").map((s) => s.trim()).filter(Boolean),
        experience_years: f.experience_years ? Number(f.experience_years) : undefined,
        registration_number: f.registration_number.trim() || undefined,
        tax_number: f.tax_number.trim() || undefined,
        notes: f.notes.trim() || undefined,
      },
    }),
    onSuccess: () => { toast.success("تمت إضافة الجهة"); onDone(); },
    onError: (e: any) => toast.error(e.message ?? "خطأ"),
  });

  return (
    <div className="mb-6 rounded-2xl border border-border bg-card p-5">
      <h2 className="mb-4 font-bold">إضافة مقاول أو شريك</h2>
      <div className="grid gap-3 md:grid-cols-3">
        <input className={inputCls} placeholder="الاسم *" value={f.name} onChange={(e) => set("name", e.target.value)} />
        <select className={inputCls} value={f.kind} onChange={(e) => set("kind", e.target.value)}>
          {Object.entries(KIND_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <input className={inputCls} placeholder="مسؤول التواصل" value={f.contact_name} onChange={(e) => set("contact_name", e.target.value)} />
        <input className={inputCls} placeholder="البريد الإلكتروني" value={f.email} onChange={(e) => set("email", e.target.value)} />
        <input className={inputCls} placeholder="الهاتف" value={f.phone} onChange={(e) => set("phone", e.target.value)} />
        <input className={inputCls} placeholder="المحافظة" value={f.governorate} onChange={(e) => set("governorate", e.target.value)} />
        <input className={inputCls} placeholder="المدينة" value={f.city} onChange={(e) => set("city", e.target.value)} />
        <input className={inputCls} placeholder="التخصصات (مفصولة بفاصلة)" value={f.specializations} onChange={(e) => set("specializations", e.target.value)} />
        <input className={inputCls} type="number" placeholder="سنوات الخبرة" value={f.experience_years} onChange={(e) => set("experience_years", e.target.value)} />
        <input className={inputCls} placeholder="رقم السجل" value={f.registration_number} onChange={(e) => set("registration_number", e.target.value)} />
        <input className={inputCls} placeholder="الرقم الضريبي" value={f.tax_number} onChange={(e) => set("tax_number", e.target.value)} />
        <input className={inputCls} placeholder="ملاحظات" value={f.notes} onChange={(e) => set("notes", e.target.value)} />
      </div>
      <button onClick={() => m.mutate()} disabled={m.isPending || f.name.trim().length < 2}
        className="mt-4 rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">
        حفظ الجهة
      </button>
    </div>
  );
}

function PartnerProfile({ id }: { id: string }) {
  const qc = useQueryClient();
  const profileFn = useServerFn(getPartnerProfile);
  const q = useQuery({ queryKey: ["admin", "partner", id], queryFn: () => profileFn({ data: { id } }) });
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin", "partner", id] });
    qc.invalidateQueries({ queryKey: ["admin", "partners"] });
    qc.invalidateQueries({ queryKey: ["admin", "partner-resources"] });
  };

  if (q.isLoading) return <p className="mt-4 text-sm text-muted-foreground">جارٍ تحميل الملف…</p>;
  const data: any = q.data;
  if (!data?.partner) return <p className="mt-4 text-sm text-muted-foreground">تعذر تحميل الملف.</p>;

  return (
    <div className="mt-5 space-y-6 border-t border-border pt-5">
      <section className="grid gap-2 text-sm md:grid-cols-2">
        <Field label="البريد" value={data.partner.email} />
        <Field label="الهاتف" value={data.partner.phone} />
        <Field label="رقم السجل" value={data.partner.registration_number} />
        <Field label="الرقم الضريبي" value={data.partner.tax_number} />
        <Field label="الأداء" value={data.partner.performance_score != null ? `${data.partner.performance_score}/100` : null} />
        <Field label="الامتثال" value={data.partner.compliance_score != null ? `${data.partner.compliance_score}/100` : null} />
      </section>

      <VerificationBox partner={data.partner} onDone={refresh} />
      <DocumentsBox partnerId={id} docs={data.documents} onDone={refresh} />
      <PastProjectsBox partnerId={id} projects={data.projects} onDone={refresh} />
      <AllocationsBox partnerId={id} resources={data.resources} onDone={refresh} />
    </div>
  );
}

function Field({ label, value }: { label: string; value: any }) {
  return <div><span className="text-muted-foreground">{label}: </span><span className="font-medium">{value || "—"}</span></div>;
}

function VerificationBox({ partner, onDone }: { partner: any; onDone: () => void }) {
  const setStatus = useServerFn(setPartnerVerification);
  const [reason, setReason] = useState("");
  const [perf, setPerf] = useState("");
  const [comp, setComp] = useState("");

  const m = useMutation({
    mutationFn: (status: string) => {
      if (reason.trim().length < 5) throw new Error("التبرير مطلوب (5 أحرف على الأقل)");
      return setStatus({ data: {
        id: partner.id, status: status as any, reason: reason.trim(),
        performance_score: perf ? Number(perf) : undefined,
        compliance_score: comp ? Number(comp) : undefined,
      } });
    },
    onSuccess: () => { toast.success("تم تحديث حالة التحقق"); setReason(""); onDone(); },
    onError: (e: any) => toast.error(e.message ?? "خطأ"),
  });

  return (
    <section className="rounded-xl border border-border p-4">
      <h3 className="mb-3 font-bold">حالة التحقق</h3>
      <div className="mb-2 grid gap-2 md:grid-cols-3">
        <input className={inputCls} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="سبب القرار (إلزامي)" />
        <input className={inputCls} type="number" value={perf} onChange={(e) => setPerf(e.target.value)} placeholder="تقييم الأداء 0-100" />
        <input className={inputCls} type="number" value={comp} onChange={(e) => setComp(e.target.value)} placeholder="تقييم الامتثال 0-100" />
      </div>
      <div className="flex flex-wrap gap-2">
        {Object.entries(VERIFY_LABELS).map(([k, v]) => (
          <button key={k} onClick={() => m.mutate(k)} disabled={m.isPending}
            className="rounded-md border border-input px-3 py-1.5 text-sm hover:bg-accent disabled:opacity-50">{v}</button>
        ))}
      </div>
    </section>
  );
}

function DocumentsBox({ partnerId, docs, onDone }: { partnerId: string; docs: any[]; onDone: () => void }) {
  const add = useServerFn(addPartnerDocument);
  const signUrl = useServerFn(getPartnerDocumentUrl);
  const [title, setTitle] = useState("");
  const [docType, setDocType] = useState("سجل تجاري");
  const [expires, setExpires] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  async function upload() {
    if (!file || title.trim().length < 2) { toast.error("العنوان والملف مطلوبان"); return; }
    setBusy(true);
    try {
      const ext = file.name.split(".").pop() ?? "bin";
      const path = `${partnerId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await supabase.storage.from("partner-documents").upload(path, file);
      if (error) throw new Error(error.message);
      await add({ data: { partner_id: partnerId, doc_type: docType.trim(), title: title.trim(), storage_path: path, expires_on: expires || undefined } });
      toast.success("تم رفع ملف التحقق");
      setTitle(""); setFile(null); setExpires("");
      onDone();
    } catch (e: any) {
      toast.error(e.message ?? "تعذر الرفع");
    } finally { setBusy(false); }
  }

  async function open(path: string) {
    try {
      const { url } = await signUrl({ data: { storage_path: path } });
      window.open(url, "_blank", "noopener");
    } catch (e: any) { toast.error(e.message ?? "تعذر فتح الملف"); }
  }

  return (
    <section className="rounded-xl border border-border p-4">
      <h3 className="mb-3 flex items-center gap-2 font-bold"><FileTextIcon className="h-4 w-4" /> ملفات التحقق</h3>
      {docs.length === 0 ? <p className="mb-3 text-sm text-muted-foreground">لا توجد ملفات بعد.</p> : (
        <ul className="mb-3 space-y-2 text-sm">
          {docs.map((d) => (
            <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted/40 px-3 py-2">
              <span>{d.title} <span className="text-xs text-muted-foreground">· {d.doc_type}{d.expires_on ? ` · ينتهي ${d.expires_on}` : ""}</span></span>
              <span className="flex items-center gap-2">
                <span className="rounded-full bg-background px-2 py-0.5 text-xs">{VERIFY_LABELS[d.review_status] ?? d.review_status}</span>
                <button onClick={() => open(d.storage_path)} className="rounded-md border border-input px-2 py-1 text-xs hover:bg-accent">عرض</button>
              </span>
            </li>
          ))}
        </ul>
      )}
      <div className="grid gap-2 md:grid-cols-4">
        <input className={inputCls} placeholder="عنوان الملف" value={title} onChange={(e) => setTitle(e.target.value)} />
        <input className={inputCls} placeholder="نوع الملف" value={docType} onChange={(e) => setDocType(e.target.value)} />
        <input className={inputCls} type="date" value={expires} onChange={(e) => setExpires(e.target.value)} />
        <input className={inputCls} type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      </div>
      <button onClick={upload} disabled={busy} className="mt-3 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">
        {busy ? "جارٍ الرفع…" : "رفع الملف"}
      </button>
      <p className="mt-2 text-xs text-muted-foreground">الملفات محفوظة في مساحة خاصة لا يراها إلا فريق الإدارة والمراجعة.</p>
    </section>
  );
}

function PastProjectsBox({ partnerId, projects, onDone }: { partnerId: string; projects: any[]; onDone: () => void }) {
  const add = useServerFn(addPartnerPastProject);
  const [f, setF] = useState({ title: "", location: "", value_amount: "", completed_on: "", outcome: "" });
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));

  const m = useMutation({
    mutationFn: () => add({ data: {
      partner_id: partnerId, title: f.title.trim(),
      location: f.location.trim() || undefined,
      value_amount: f.value_amount ? Number(f.value_amount) : undefined,
      currency: "EGP",
      completed_on: f.completed_on || undefined,
      outcome: f.outcome.trim() || undefined,
    } }),
    onSuccess: () => { toast.success("تمت إضافة المشروع"); setF({ title: "", location: "", value_amount: "", completed_on: "", outcome: "" }); onDone(); },
    onError: (e: any) => toast.error(e.message ?? "خطأ"),
  });

  return (
    <section className="rounded-xl border border-border p-4">
      <h3 className="mb-3 font-bold">المشاريع السابقة</h3>
      {projects.length === 0 ? <p className="mb-3 text-sm text-muted-foreground">لا توجد مشاريع مسجّلة.</p> : (
        <ul className="mb-3 space-y-2 text-sm">
          {projects.map((p) => (
            <li key={p.id} className="rounded-lg bg-muted/40 px-3 py-2">
              <span className="font-medium">{p.title}</span>
              <span className="text-xs text-muted-foreground">
                {p.location ? ` · ${p.location}` : ""}
                {p.value_amount ? ` · ${Number(p.value_amount).toLocaleString("en")} ${p.currency}` : ""}
                {p.completed_on ? ` · ${p.completed_on}` : ""}
              </span>
              {p.outcome && <p className="mt-1 text-xs text-foreground/70">{p.outcome}</p>}
            </li>
          ))}
        </ul>
      )}
      <div className="grid gap-2 md:grid-cols-5">
        <input className={inputCls} placeholder="عنوان المشروع" value={f.title} onChange={(e) => set("title", e.target.value)} />
        <input className={inputCls} placeholder="الموقع" value={f.location} onChange={(e) => set("location", e.target.value)} />
        <input className={inputCls} type="number" placeholder="القيمة" value={f.value_amount} onChange={(e) => set("value_amount", e.target.value)} />
        <input className={inputCls} type="date" value={f.completed_on} onChange={(e) => set("completed_on", e.target.value)} />
        <input className={inputCls} placeholder="النتيجة" value={f.outcome} onChange={(e) => set("outcome", e.target.value)} />
      </div>
      <button onClick={() => m.mutate()} disabled={m.isPending || f.title.trim().length < 2}
        className="mt-3 rounded-lg border border-input px-4 py-2 text-sm font-semibold hover:bg-accent disabled:opacity-50">إضافة مشروع</button>
    </section>
  );
}

function AllocationsBox({ partnerId, resources, onDone }: { partnerId: string; resources: any[]; onDone: () => void }) {
  const add = useServerFn(createResourceAllocation);
  const [f, setF] = useState({ resource_kind: "financial", description: "", value_amount: "", quantity: "", unit: "", notes: "" });
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));

  const m = useMutation({
    mutationFn: () => add({ data: {
      partner_id: partnerId,
      resource_kind: f.resource_kind as any,
      description: f.description.trim(),
      value_amount: f.value_amount ? Number(f.value_amount) : undefined,
      quantity: f.quantity ? Number(f.quantity) : undefined,
      unit: f.unit.trim() || undefined,
      currency: "EGP",
      notes: f.notes.trim() || undefined,
    } }),
    onSuccess: () => { toast.success("تم تسجيل المورد"); setF({ resource_kind: "financial", description: "", value_amount: "", quantity: "", unit: "", notes: "" }); onDone(); },
    onError: (e: any) => toast.error(e.message ?? "خطأ"),
  });

  return (
    <section className="rounded-xl border border-border p-4">
      <h3 className="mb-3 font-bold">موارد الشريك</h3>
      {resources.length === 0 ? <p className="mb-3 text-sm text-muted-foreground">لا توجد موارد مسجّلة.</p> : (
        <ul className="mb-3 space-y-2 text-sm">
          {resources.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted/40 px-3 py-2">
              <span>
                {r.description}
                <span className="text-xs text-muted-foreground">
                  {" · "}{RESOURCE_KIND_LABELS[r.resource_kind] ?? r.resource_kind}
                  {r.value_amount ? ` · ${Number(r.value_amount).toLocaleString("en")} ${r.currency}` : ""}
                  {r.campaigns?.title ? ` · ${r.campaigns.title}` : ""}
                </span>
              </span>
              <span className="rounded-full bg-background px-2 py-0.5 text-xs">{RESOURCE_STATUS_LABELS[r.status] ?? r.status}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="grid gap-2 md:grid-cols-5">
        <select className={inputCls} value={f.resource_kind} onChange={(e) => set("resource_kind", e.target.value)}>
          {Object.entries(RESOURCE_KIND_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <input className={inputCls} placeholder="وصف المورد" value={f.description} onChange={(e) => set("description", e.target.value)} />
        <input className={inputCls} type="number" placeholder="القيمة" value={f.value_amount} onChange={(e) => set("value_amount", e.target.value)} />
        <input className={inputCls} type="number" placeholder="الكمية" value={f.quantity} onChange={(e) => set("quantity", e.target.value)} />
        <input className={inputCls} placeholder="الوحدة" value={f.unit} onChange={(e) => set("unit", e.target.value)} />
      </div>
      <button onClick={() => m.mutate()} disabled={m.isPending || f.description.trim().length < 3}
        className="mt-3 rounded-lg border border-input px-4 py-2 text-sm font-semibold hover:bg-accent disabled:opacity-50">تسجيل مورد</button>
    </section>
  );
}

function CsrTab() {
  const qc = useQueryClient();
  const listFn = useServerFn(listCsrRequests);
  const approve = useServerFn(approveCsrAsPartner);
  const q = useQuery({ queryKey: ["admin", "csr"], queryFn: () => listFn() });
  const rows = (q.data ?? []) as any[];
  const [reasons, setReasons] = useState<Record<string, string>>({});

  const m = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => {
      if (reason.trim().length < 5) throw new Error("التبرير مطلوب (5 أحرف على الأقل)");
      return approve({ data: { csr_id: id, reason: reason.trim() } });
    },
    onSuccess: () => {
      toast.success("تم اعتماد الشركة كشريك تشغيلي");
      qc.invalidateQueries({ queryKey: ["admin", "csr"] });
      qc.invalidateQueries({ queryKey: ["admin", "partners"] });
    },
    onError: (e: any) => toast.error(e.message ?? "خطأ"),
  });

  if (q.isLoading) return <p className="text-sm text-muted-foreground">جارٍ التحميل…</p>;
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">لا توجد طلبات شراكة.</p>;

  return (
    <ul className="space-y-3">
      {rows.map((c) => (
        <li key={c.id} className="rounded-2xl border border-border bg-card p-5">
          <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 font-bold"><BuildingIcon className="h-4 w-4" /> {c.company_name}</div>
              <div className="text-xs text-muted-foreground">
                {c.contact_name} · {c.email}{c.phone ? ` · ${c.phone}` : ""} · {c.partnership_type}
                {c.estimated_budget ? ` · ${Number(c.estimated_budget).toLocaleString("en")} ${c.currency}` : ""}
              </div>
            </div>
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs">{c.status}</span>
          </div>
          {c.message && <p className="mb-3 whitespace-pre-wrap text-sm text-foreground/80">{c.message}</p>}
          <div className="flex flex-wrap gap-2">
            <input className={`${inputCls} md:max-w-sm`} placeholder="سبب الاعتماد (إلزامي)"
              value={reasons[c.id] ?? ""} onChange={(e) => setReasons((p) => ({ ...p, [c.id]: e.target.value }))} />
            <button onClick={() => m.mutate({ id: c.id, reason: reasons[c.id] ?? "" })} disabled={m.isPending}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">
              اعتماد كشريك
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
