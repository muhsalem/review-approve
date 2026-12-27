import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast, Toaster } from "sonner";
import { BuildingIcon, PlusIcon, MapPinIcon } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { listPublicVacancies, createVacancy, listMyVacancies } from "@/lib/vacancies.functions";
import { useSession } from "@/hooks/use-session";

export const Route = createFileRoute("/vacancies")({
  head: () => ({
    meta: [
      { title: "بنك الوحدات الشاغرة — مَأوَى" },
      { name: "description", content: "سجّل وحدتك السكنية المستقلة الشاغرة أو تصفّح الوحدات المتاحة للسكن المؤقت والإيجار الاجتماعي المدعوم، وربطها بالأسر المحتاجة بخصوصية تامة." },
      { property: "og:title", content: "بنك الوحدات الشاغرة — مَأوَى" },
      { property: "og:description", content: "وحدة مستقلة مغلقة اليوم قد تكون مأوى كريماً لأسرة غداً." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VacanciesPage,
});

export const OFFER_LABELS: Record<string, string> = {
  free: "استضافة مجانية مستقلة (حق انتفاع مؤقت)",
  subsidized: "إيجار مدعوم جزئياً",
  social_rent: "إيجار اجتماعي ميسّر",
  temporary: "إيواء طارئ انتقالي (3–6 أشهر)",
};

const UNIT_TYPES = ["شقة مستقلة", "منزل مستقل", "دور كامل", "استوديو مستقل"];

function VacanciesPage() {
  const { user } = useSession();
  const qc = useQueryClient();
  const publicFn = useServerFn(listPublicVacancies);
  const mineFn = useServerFn(listMyVacancies);
  const createFn = useServerFn(createVacancy);

  const listQ = useQuery({ queryKey: ["vacancies", "public"], queryFn: () => publicFn() });
  const mineQ = useQuery({ queryKey: ["vacancies", "mine"], queryFn: () => mineFn(), enabled: !!user });

  const [gov, setGov] = useState("");
  const [offer, setOffer] = useState("");
  const [form, setForm] = useState({
    unit_type: "شقة مستقلة", offer_type: "social_rent", governorate: "", city: "",
    rooms: 2, area_sqm: "", monthly_rent: "", unit_condition: "", contact_phone: "", notes: "",
  });

  const rows = ((listQ.data as any)?.data ?? []).filter((v: any) => {
    if (gov && !String(v.governorate).includes(gov)) return false;
    if (offer && v.offer_type !== offer) return false;
    return true;
  });

  const m = useMutation({
    mutationFn: () => {
      if (form.governorate.trim().length < 2) throw new Error("أدخل المحافظة");
      return createFn({ data: {
        unit_type: form.unit_type,
        offer_type: form.offer_type as any,
        governorate: form.governorate.trim(),
        city: form.city.trim() || undefined,
        rooms: Number(form.rooms) || 1,
        area_sqm: form.area_sqm ? Number(form.area_sqm) : undefined,
        monthly_rent: form.monthly_rent ? Number(form.monthly_rent) : undefined,
        currency: "EGP",
        unit_condition: form.unit_condition.trim() || undefined,
        contact_phone: form.contact_phone.trim() || undefined,
        notes: form.notes.trim() || undefined,
      } });
    },
    onSuccess: () => {
      toast.success("تم تسجيل الوحدة — ستظهر للعامة بعد اعتماد فريق المراجعة");
      qc.invalidateQueries({ queryKey: ["vacancies"] });
      setForm({ ...form, governorate: "", city: "", area_sqm: "", monthly_rent: "", unit_condition: "", contact_phone: "", notes: "" });
    },
    onError: (e: any) => toast.error(e.message ?? "تعذّر التسجيل"),
  });

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <Toaster richColors position="top-center" />
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-10">
        <div className="flex items-center gap-3 mb-2">
          <BuildingIcon className="h-8 w-8 text-primary" />
          <h1 className="text-3xl md:text-4xl font-black text-primary">بنك الوحدات الشاغرة</h1>
        </div>
        <p className="text-muted-foreground mb-8 max-w-2xl">
          آلاف الوحدات مغلقة بلا استخدام بينما تبحث أسر عن مأوى. سجّل وحدتك هنا، وسيتواصل فريق المراجعة
          لمطابقتها مع حالة مناسبة وفق ضوابط واضحة. بيانات التواصل لا تظهر للعامة.
        </p>

        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <section>
            <div className="mb-4 flex flex-wrap gap-2">
              <input
                value={gov} onChange={(e) => setGov(e.target.value)} placeholder="ابحث بالمحافظة"
                className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
              />
              <select value={offer} onChange={(e) => setOffer(e.target.value)} className="rounded-lg border border-input bg-background px-3 py-2 text-sm">
                <option value="">كل أنواع العرض</option>
                {Object.entries(OFFER_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <span className="self-center text-xs text-muted-foreground">النتائج: {rows.length}</span>
            </div>

            {listQ.isLoading ? (
              <p className="text-sm text-muted-foreground">جارٍ التحميل…</p>
            ) : rows.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                لا توجد وحدات معتمدة مطابقة حتى الآن. كن أول من يسجّل وحدة.
              </p>
            ) : (
              <ul className="grid gap-3 sm:grid-cols-2">
                {rows.map((v: any) => (
                  <li key={v.id} className="rounded-2xl border border-border bg-card p-5">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <span className="font-bold">{v.unit_type} · {v.rooms} غرفة</span>
                      <span className="rounded-full bg-accent px-2 py-0.5 text-xs">{OFFER_LABELS[v.offer_type] ?? v.offer_type}</span>
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1 mb-2">
                      <MapPinIcon className="h-3.5 w-3.5" /> {v.governorate}{v.city ? ` / ${v.city}` : ""}
                    </div>
                    <div className="text-sm">
                      {v.area_sqm ? `${Number(v.area_sqm)} م² · ` : ""}
                      {v.monthly_rent ? `${Number(v.monthly_rent).toLocaleString("en")} ${v.currency} شهرياً` : "بدون مقابل مادي"}
                    </div>
                    {v.unit_condition && <p className="mt-1 text-xs text-muted-foreground">{v.unit_condition}</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <aside className="rounded-2xl border border-border bg-card p-6 h-fit">
            <div className="mb-4 flex items-center gap-2 font-bold"><PlusIcon className="h-4 w-4" /> سجّل وحدة شاغرة</div>
            {!user ? (
              <p className="text-sm text-muted-foreground">
                يلزم تسجيل الدخول لتسجيل وحدة.{" "}
                <Link to="/auth" className="font-semibold text-primary underline">تسجيل الدخول</Link>
              </p>
            ) : (
              <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); m.mutate(); }}>
                <Field label="نوع الوحدة">
                  <select value={form.unit_type} onChange={(e) => setForm({ ...form, unit_type: e.target.value })} className={inputCls}>
                    {UNIT_TYPES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </Field>
                <Field label="نوع العرض">
                  <select value={form.offer_type} onChange={(e) => setForm({ ...form, offer_type: e.target.value })} className={inputCls}>
                    {Object.entries(OFFER_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </Field>
                <Field label="المحافظة *"><input value={form.governorate} onChange={(e) => setForm({ ...form, governorate: e.target.value })} className={inputCls} /></Field>
                <Field label="المدينة / الحي"><input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className={inputCls} /></Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="عدد الغرف"><input type="number" min={1} value={form.rooms} onChange={(e) => setForm({ ...form, rooms: Number(e.target.value) })} className={inputCls} /></Field>
                  <Field label="المساحة (م²)"><input type="number" min={0} value={form.area_sqm} onChange={(e) => setForm({ ...form, area_sqm: e.target.value })} className={inputCls} /></Field>
                </div>
                <Field label="الإيجار الشهري المطلوب (اتركه فارغاً إن كان مجاناً)">
                  <input type="number" min={0} value={form.monthly_rent} onChange={(e) => setForm({ ...form, monthly_rent: e.target.value })} className={inputCls} />
                </Field>
                <Field label="حالة الوحدة"><input value={form.unit_condition} onChange={(e) => setForm({ ...form, unit_condition: e.target.value })} placeholder="مثال: تشطيب كامل وجاهزة للسكن" className={inputCls} /></Field>
                <Field label="رقم تواصل (لا يظهر للعامة)"><input value={form.contact_phone} onChange={(e) => setForm({ ...form, contact_phone: e.target.value })} className={inputCls} /></Field>
                <Field label="ملاحظات"><textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} className={inputCls} /></Field>
                <button disabled={m.isPending} className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60">
                  {m.isPending ? "جارٍ الحفظ…" : "تسجيل الوحدة"}
                </button>
              </form>
            )}

            {user && (mineQ.data as any[] | undefined)?.length ? (
              <div className="mt-6 border-t border-border pt-4">
                <div className="mb-2 text-sm font-bold">وحداتي</div>
                <ul className="space-y-2 text-xs">
                  {(mineQ.data as any[]).map((v) => (
                    <li key={v.id} className="flex items-center justify-between gap-2">
                      <span>{v.unit_type} — {v.governorate}</span>
                      <span className="rounded-full bg-muted px-2 py-0.5">{statusAr(v.status)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </aside>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

const inputCls = "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold">{label}</span>
      {children}
    </label>
  );
}

function statusAr(s: string) {
  return ({ pending: "قيد المراجعة", approved: "معتمدة", matched: "تمت المطابقة", withdrawn: "مسحوبة" } as Record<string, string>)[s] ?? s;
}
