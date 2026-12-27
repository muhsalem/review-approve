import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast, Toaster } from "sonner";
import { createCampaign } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/new-campaign")({
  ssr: false,
  component: NewCampaign,
});

function NewCampaign() {
  const navigate = useNavigate();
  const fn = useServerFn(createCampaign);
  const [f, setF] = useState({
    slug: "", title: "", summary: "", description: "",
    category: "renovation" as const, country: "مصر", city: "",
    cover_image_url: "", goal_amount: 125000, currency: "EGP",
    status: "active" as const,
  });

  const m = useMutation({
    mutationFn: () => fn({ data: { ...f, goal_amount: Number(f.goal_amount) } }),
    onSuccess: (r) => { toast.success("تم إنشاء الحملة"); navigate({ to: "/campaigns/$slug", params: { slug: r.slug } }); },
    onError: (e: any) => toast.error(e.message ?? "خطأ"),
  });

  const set = (k: string, v: any) => setF((prev) => ({ ...prev, [k]: v }));

  return (
    <div className="max-w-2xl">
      <Toaster richColors position="top-center" />
      <h1 className="text-2xl font-black mb-6">إنشاء حملة جديدة</h1>
      <form onSubmit={(e) => { e.preventDefault(); m.mutate(); }} className="space-y-4">
        <F label="العنوان"><input required maxLength={200} value={f.title} onChange={(e) => set("title", e.target.value)} className={inp} /></F>
        <F label="المعرّف (slug — أحرف إنجليزية صغيرة وأرقام و -)"><input required pattern="[a-z0-9-]{3,80}" value={f.slug} onChange={(e) => set("slug", e.target.value)} className={inp} /></F>
        <F label="الملخص"><textarea required minLength={10} maxLength={500} rows={2} value={f.summary} onChange={(e) => set("summary", e.target.value)} className={inp} /></F>
        <F label="الوصف الكامل"><textarea rows={5} maxLength={5000} value={f.description} onChange={(e) => set("description", e.target.value)} className={inp} /></F>
        <div className="grid grid-cols-2 gap-3">
          <F label="الفئة">
            <select value={f.category} onChange={(e) => set("category", e.target.value)} className={inp}>
              <option value="build">بناء</option>
              <option value="renovation">ترميم</option>
              <option value="rent_sponsorship">كفالة إيجار</option>
              <option value="disaster_relief">إغاثة كوارث</option>
              <option value="islamic_finance">تمويل إسلامي</option>
              <option value="other">أخرى</option>
            </select>
          </F>
          <F label="الحالة">
            <select value={f.status} onChange={(e) => set("status", e.target.value)} className={inp}>
              <option value="active">نشرها فوراً</option>
              <option value="draft">حفظ كمسودة</option>
            </select>
          </F>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <F label="الدولة"><input maxLength={80} value={f.country} onChange={(e) => set("country", e.target.value)} className={inp} /></F>
          <F label="المدينة"><input maxLength={80} value={f.city} onChange={(e) => set("city", e.target.value)} className={inp} /></F>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <F label="المبلغ المستهدف"><input type="number" min={1} required value={f.goal_amount} onChange={(e) => set("goal_amount", Number(e.target.value))} className={inp} /></F>
          <F label="العملة (3 أحرف)"><input required maxLength={3} minLength={3} value={f.currency} onChange={(e) => set("currency", e.target.value.toUpperCase())} className={inp} /></F>
        </div>
        <F label="رابط صورة الغلاف (اختياري)"><input type="url" value={f.cover_image_url} onChange={(e) => set("cover_image_url", e.target.value)} className={inp} /></F>
        <button type="submit" disabled={m.isPending} className="rounded-lg bg-primary px-6 py-2.5 font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50">
          {m.isPending ? "..." : "إنشاء الحملة"}
        </button>
      </form>
    </div>
  );
}

const inp = "w-full rounded-lg border border-input bg-background px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring";
function F({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-1 block text-sm font-medium">{label}</span>{children}</label>;
}
