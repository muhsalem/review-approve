import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { z } from "zod";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { useSession } from "@/hooks/use-session";
import { supabase } from "@/integrations/supabase/client";
import { listPrograms, submitApplicationWithHsi } from "@/lib/cases.functions";
import { HSI_FACTORS, computeHsi, bandInfo } from "@/lib/hsi";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Toaster, toast } from "sonner";

const schema = z.object({
  full_name: z.string().trim().min(2, "الاسم قصير جداً").max(120),
  phone: z.string().trim().max(30).optional(),
  country: z.string().trim().min(2, "الدولة مطلوبة").max(80),
  city: z.string().trim().max(80).optional(),
  household_size: z.coerce.number().int().min(1).max(50).optional(),
  program_id: z.string().uuid().optional(),
  need_type: z.enum(["build", "renovation", "rent_sponsorship", "disaster_relief", "islamic_finance", "other"]),
  requested_amount: z.coerce.number().min(0).max(10_000_000).optional(),
  situation: z.string().trim().min(20, "الرجاء تفصيل الحالة بما لا يقل عن 20 حرفاً").max(4000),
});

const CATEGORY_LABELS: Record<string, string> = {
  build: "بناء منزل",
  renovation: "ترميم",
  rent_sponsorship: "كفالة إيجار",
  disaster_relief: "إغاثة كارثة",
  islamic_finance: "تمويل إسلامي",
  other: "أخرى",
};

export const Route = createFileRoute("/apply")({
  head: () => ({
    meta: [
      { title: "طلب مساعدة سكنية — مَأوَى" },
      { name: "description", content: "نموذج طلب مساعدة متكامل يشمل شروط البرنامج واستبيان مؤشر الأمن السكني، ويصل مباشرة لفريق المراجعة." },
      { property: "og:title", content: "طلب مساعدة سكنية — مَأوَى" },
      { property: "og:description", content: "قدّم طلبك مع استبيان مؤشر الأمن السكني ليُصنَّف حسب الأولوية." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ApplyPage,
});

function ApplyPage() {
  const { user, loading } = useSession();
  const navigate = useNavigate();
  const submit = useServerFn(submitApplicationWithHsi);
  const { data: programs = [] } = useQuery({ queryKey: ["programs"], queryFn: () => listPrograms() });
  const [busy, setBusy] = useState(false);
  const [programId, setProgramId] = useState("");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [files, setFiles] = useState<File[]>([]);

  const selectedProgram = useMemo(
    () => programs.find((p) => p.id === programId),
    [programs, programId],
  );
  const answered = HSI_FACTORS.filter((f) => answers[f.key] !== undefined).length;
  const complete = answered === HSI_FACTORS.length;
  const preview = complete ? computeHsi(answers) : null;

  if (loading) return null;
  if (!user) {
    return (
      <PageShell>
        <div className="rounded-2xl border border-border bg-card p-8 text-center max-w-md mx-auto space-y-4">
          <h1 className="text-xl font-bold">سجّل الدخول لتقديم طلبك بسرية تامة</h1>
          <p className="text-sm text-muted-foreground">
            لحماية بيانات وصور مسكنك، يُحفظ الطلب في حسابك المشفّر فقط ولا يُنشر للعامة. جميع خدمات التقييم والمساعدة في مَأوَى <strong>مجانية 100% بلا أي رسوم أو وسطاء</strong>.
          </p>
          <Link to="/auth" className="inline-flex rounded-lg bg-primary px-5 py-2.5 font-semibold text-primary-foreground">دخول / إنشاء حساب مجاني</Link>
          <p className="text-xs text-muted-foreground pt-2 border-t border-border">
            إذا تعذّر عليك استخدام البريد الإلكتروني، يمكنك التقديم عبر الباحث الاجتماعي في أقرب جمعية قاعدية شريكة أو مراسلتنا عبر <Link to="/contact" className="text-primary underline">صفحة التواصل</Link>.
          </p>
        </div>
      </PageShell>
    );
  }

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!complete) {
      toast.error("يجب الإجابة على كل أسئلة مؤشر الأمن السكني");
      return;
    }
    setBusy(true);
    try {
      const fd = new FormData(e.currentTarget);
      const raw = {
        full_name: fd.get("full_name"),
        phone: fd.get("phone") || undefined,
        country: fd.get("country"),
        city: fd.get("city") || undefined,
        household_size: fd.get("household_size") ? Number(fd.get("household_size")) : undefined,
        program_id: fd.get("program_id") || undefined,
        need_type: fd.get("need_type"),
        requested_amount: fd.get("requested_amount") ? Number(fd.get("requested_amount")) : undefined,
        situation: fd.get("situation"),
      };
      const parsed = schema.parse(raw);

      const photos: string[] = [];
      for (const file of files.slice(0, 6)) {
        const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
        const path = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: upErr } = await supabase.storage.from("house-photos").upload(path, file, {
          contentType: file.type || "image/jpeg",
          upsert: false,
        });
        if (upErr) throw new Error(`تعذّر رفع الصورة: ${upErr.message}`);
        photos.push(path);
      }

      await submit({
        data: {
          ...parsed,
          phone: parsed.phone || undefined,
          city: parsed.city || undefined,
          program_id: parsed.program_id || undefined,
          photos,
          hsi_answers: answers,
        },
      });
      toast.success("تم إرسال طلبك واستبيان المؤشر إلى فريق المراجعة.");
      navigate({ to: "/dashboard" });
    } catch (err: any) {
      toast.error(err.errors?.[0]?.message ?? err.message ?? "خطأ في الإرسال");
    } finally {
      setBusy(false);
    }
  };

  return (
    <PageShell>
      <Toaster richColors position="top-center" />
      <h1 className="text-3xl font-black text-primary mb-2">طلب مساعدة سكنية (مجاناً بالكامل)</h1>
      <p className="text-sm text-muted-foreground mb-6">
        النموذج من ثلاث خطوات: اختيار البرنامج وقراءة شروطه، بياناتك الأساسية، ثم استبيان مؤشر الأمن السكني (استمارة بحث حالة داخلية لطالبي الخدمة).
        لا نتقاضى أي رسوم ولا نشترط تصوير وجوه أفراد الأسرة.
      </p>

      <form onSubmit={onSubmit} className="space-y-6">
        {/* الخطوة 1 — البرنامج وشروطه */}
        <section className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-soft)] space-y-4">
          <StepTitle n={1} title="اختيار البرنامج وشروطه" />
          <label className="block">
            <span className="mb-1 block text-sm font-medium">البرنامج المطلوب</span>
            <select
              name="program_id"
              value={programId}
              onChange={(e) => setProgramId(e.target.value)}
              className="w-full rounded-lg border border-input bg-background px-3 py-2"
            >
              <option value="">لا أعرف — يحدّده فريق المراجعة</option>
              {programs.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <span className="mt-1 block text-xs text-muted-foreground">
              يمكنك استعراض <Link to="/programs" className="text-primary underline">تفاصيل كل البرامج</Link>.
            </span>
          </label>

          {selectedProgram ? (
            <div className="rounded-xl border border-primary/25 bg-primary/5 p-4 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-bold text-primary">{selectedProgram.name}</h3>
                <span className="rounded-full bg-background px-2 py-0.5 text-xs text-muted-foreground">
                  رمز البرنامج: {selectedProgram.code}
                </span>
              </div>
              {selectedProgram.description && (
                <p className="text-sm leading-relaxed text-muted-foreground">{selectedProgram.description}</p>
              )}
              <dl className="grid gap-3 sm:grid-cols-3 text-sm">
                <Term label="نوع الاحتياج المشمول" value={CATEGORY_LABELS[selectedProgram.category] ?? selectedProgram.category} />
                <Term
                  label="الحد الأقصى للمنحة"
                  value={
                    selectedProgram.max_grant_amount
                      ? `${Number(selectedProgram.max_grant_amount).toLocaleString("ar-EG")} ${selectedProgram.currency}`
                      : "يُحدَّد حسب دراسة الحالة"
                  }
                />
                <Term label="مدة المراجعة المستهدفة" value={`${selectedProgram.sla_days} يوماً`} />
              </dl>
              <div>
                <p className="mb-1 text-sm font-semibold">شروط التقديم على هذا البرنامج</p>
                <ul className="list-disc space-y-1 pe-5 text-sm text-muted-foreground">
                  <li>أن يكون الاحتياج ضمن فئة «{CATEGORY_LABELS[selectedProgram.category] ?? selectedProgram.category}».</li>
                  <li>تعبئة استبيان مؤشر الأمن السكني كاملاً بإجابات صحيحة ومطابقة للواقع.</li>
                  <li>الموافقة على زيارة ميدانية للتحقق الاجتماعي والهندسي قبل اعتماد أي دعم (ويُصرف الدعم للمقاول/المالك مباشرة لا نقداً).</li>
                  <li>ألّا يتجاوز المبلغ المطلوب الحد الأقصى للبرنامج، وأي زيادة تحتاج قرار لجنة البت المستقلة.</li>
                  <li>يحق لمقدّم الطلب التظلّم مجاناً عبر <Link to="/grievances" className="text-primary underline">بوابة التظلمات</Link> في حال رفض طلبه أو تأخره.</li>
                  <li>الأولوية تُمنح حسب درجة المؤشر وقواعد الخطر القاطع لا حسب ترتيب التقديم.</li>
                </ul>
              </div>
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
              اختر برنامجاً لعرض شروطه والحد الأقصى للمنحة ومدة المراجعة، أو اتركه للفريق ليحدّد البرنامج الأنسب.
            </p>
          )}
        </section>

        {/* الخطوة 2 — البيانات */}
        <section className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-soft)] space-y-4">
          <StepTitle n={2} title="بيانات مقدّم الطلب" />
          <p className="text-xs text-muted-foreground">بياناتك محمية وفق قانون حماية البيانات الشخصية رقم 151 لسنة 2020 — فقط أنت وفريق المراجعة المختص يمكنهم الاطلاع عليها.</p>
          <Row><Field name="full_name" label="الاسم الكامل" required /><Field name="phone" label="هاتف للتواصل (اختياري)" /></Row>
          <Row><Field name="country" label="الدولة" defaultValue="مصر" required /><Field name="city" label="المحافظة / المركز / الحي" /></Row>
          <Row>
            <Field name="household_size" label="عدد أفراد الأسرة" type="number" />
            <label className="block">
              <span className="mb-1 block text-sm font-medium">نوع الاحتياج</span>
              <select name="need_type" required defaultValue="renovation" className="w-full rounded-lg border border-input bg-background px-3 py-2">
                {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </label>
          </Row>
          <Field name="requested_amount" label="التكلفة التقديرية المطلوبة بالجنيه المصري (EGP — اختياري، يقدّرها المهندس الميداني)" type="number" />
          <label className="block">
            <span className="mb-1 block text-sm font-medium">اشرح حالتك (وفي حال الترميم بملكية خاصة، يُعد التقديم تفويضاً للمعاينة الفنية)</span>
            <textarea name="situation" required minLength={20} maxLength={4000} rows={6}
              className="w-full rounded-lg border border-input bg-background px-3 py-2" />
          </label>

          <div className="rounded-xl border border-dashed border-border p-4">
            <p className="text-sm font-medium">صور المسكن فقط بدون وجوه (حتى 6 صور — اختياري لكنها تسرّع المراجعة الهندسية)</p>
            <p className="mt-1 text-xs text-muted-foreground">
              صوّر الأجزاء المتضررة فقط: السقف، الجدران، دورة المياه، لوحة الكهرباء. تجنّب تصوير وجوه أفراد الأسرة أو بطاقات الهوية في الصور العامة.
            </p>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setFiles(Array.from(e.target.files ?? []).slice(0, 6))}
              className="mt-3 block w-full text-sm file:me-3 file:rounded-lg file:border-0 file:bg-primary file:px-4 file:py-2 file:text-sm file:font-semibold file:text-primary-foreground"
            />
            {files.length > 0 && (
              <ul className="mt-3 space-y-1 text-xs text-muted-foreground">
                {files.map((f) => (
                  <li key={f.name}>• {f.name} — {(f.size / 1024 / 1024).toFixed(1)} ميجابايت</li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* الخطوة 3 — استبيان HSI */}
        <section className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-soft)] space-y-4">
          <StepTitle n={3} title="استبيان مؤشر الأمن السكني" />
          <p className="text-xs text-muted-foreground">
            اختر الوصف الأقرب لواقعك في كل عامل. تُحتسب درجة أولية تلقائياً (مع تطبيق قواعد الخطر الإنشائي والحياتي القاطع) وتُراجَع لاحقاً ميدانياً.
            الإجابات غير الصحيحة سبب كافٍ لرفض الطلب.
          </p>
          <div className="text-xs font-medium text-muted-foreground">
            تمت الإجابة على {answered} من {HSI_FACTORS.length} عوامل
          </div>

          <div className="space-y-4">
            {HSI_FACTORS.map((f) => (
              <fieldset key={f.key} className="rounded-xl border border-border p-4">
                <legend className="px-1 text-sm font-semibold">
                  {f.label} <span className="text-xs font-normal text-muted-foreground">(وزن {f.weight}%)</span>
                </legend>
                <div className="mt-2 space-y-1.5">
                  {f.options.map((o) => (
                    <label key={o.value} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-muted/60">
                      <input
                        type="radio"
                        name={`hsi_${f.key}`}
                        value={o.value}
                        checked={answers[f.key] === o.value}
                        onChange={() => setAnswers((prev) => ({ ...prev, [f.key]: o.value }))}
                        className="accent-[hsl(var(--primary))]"
                      />
                      <span>{o.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>

          {preview && (
            <div className="rounded-xl border border-border bg-muted/40 p-4 text-sm space-y-2">
              <div>
                <span className="font-semibold">الدرجة الأولية: {preview.score} / 100</span>
                <span className={`ms-2 rounded-full px-2 py-0.5 text-xs font-semibold ${bandInfo(preview.band).className}`}>
                  {bandInfo(preview.band).label}
                </span>
              </div>
              {preview.redFlags.length > 0 && (
                <ul className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive space-y-1">
                  {preview.redFlags.map((rf) => (
                    <li key={rf}>• تم تفعيل أولوية السلامة العاجلة: {rf}</li>
                  ))}
                </ul>
              )}
              <p className="text-xs text-muted-foreground">
                مدة المراجعة المستهدفة لهذه الفئة: {bandInfo(preview.band).slaDays} أيام. الدرجة أولية وقابلة للتعديل بعد التحقق الاجتماعي والهندسي.
              </p>
            </div>
          )}
        </section>

        <button disabled={busy || !complete} type="submit"
          className="w-full rounded-lg bg-primary py-3 font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50">
          {busy ? "جارِ الإرسال..." : "إرسال الطلب إلى فريق المراجعة"}
        </button>
      </form>
    </PageShell>
  );
}

function StepTitle({ n, title }: { n: number; title: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{n}</span>
      <h2 className="text-lg font-bold">{title}</h2>
    </div>
  );
}

function Term({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-background p-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 font-semibold">{value}</dd>
    </div>
  );
}

function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-2xl px-4 py-10 w-full">{children}</main>
      <SiteFooter />
    </div>
  );
}
function Row({ children }: { children: React.ReactNode }) { return <div className="grid gap-4 md:grid-cols-2">{children}</div>; }
function Field({ name, label, type = "text", required, defaultValue }: { name: string; label: string; type?: string; required?: boolean; defaultValue?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      <input name={name} type={type} required={required} defaultValue={defaultValue} className="w-full rounded-lg border border-input bg-background px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring" />
    </label>
  );
}
