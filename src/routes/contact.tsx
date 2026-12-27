import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast, Toaster } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { submitContact } from "@/lib/content.functions";
import { MailIcon, MapPinIcon, ScaleIcon } from "lucide-react";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "تواصل معنا — مؤسسة مَأوَى" },
      { name: "description", content: "راسل مؤسسة مَأوَى للإسكان التنموي والإنساني للاستفسار أو الشراكة أو التطوّع." },
      { property: "og:title", content: "تواصل معنا — مَأوَى" },
      { property: "og:description", content: "نحن هنا للإجابة على أسئلتك بشفافية." },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const fn = useServerFn(submitContact);
  const [f, setF] = useState({ name: "", email: "", subject: "", message: "" });
  const m = useMutation({
    mutationFn: () => fn({ data: f }),
    onSuccess: () => { toast.success("تم إرسال رسالتك. سنعود إليك خلال 48 ساعة عمل."); setF({ name: "", email: "", subject: "", message: "" }); },
    onError: (e: any) => toast.error(e.message ?? "تعذّر الإرسال"),
  });

  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <Toaster richColors position="top-center" />
      <main className="flex-1 mx-auto max-w-5xl px-4 py-10 grid gap-10 md:grid-cols-2 w-full">
        <div>
          <h1 className="text-3xl md:text-4xl font-black text-primary mb-3">تواصل معنا</h1>
          <p className="text-muted-foreground mb-6 leading-relaxed">
            لأي استفسار عن البرامج السكنية، الشراكات المؤسسية (CSR)، التوريد الهندسي، أو التطوع — نستقبل رسالتك ونرد خلال 48 ساعة عمل.
          </p>
          <ul className="space-y-3 text-sm">
            <li className="flex items-center gap-3"><MapPinIcon className="h-4 w-4 text-primary shrink-0" /> جمهورية مصر العربية — مؤسسة مَأوَى للإسكان التنموي والإنساني (قيد الإشهار وفق القانون 149 لسنة 2019)</li>
            <li className="flex items-center gap-3"><MailIcon className="h-4 w-4 text-primary shrink-0" /> قنوات البريد والخط الساخن الرسمية تُعلن فور إتمام القيد</li>
          </ul>

          <div className="mt-6 rounded-2xl border border-border bg-muted/40 p-4 text-xs leading-relaxed">
            <p className="font-bold flex items-center gap-1.5 text-primary mb-1">
              <ScaleIcon className="h-4 w-4" /> هل لديك تظلّم على طلب أو بلاغ رقابي؟
            </p>
            <p className="text-muted-foreground mb-2">
              لضمان الحياد واستقلالية الفحص عن الفريق التنفيذي، قدّم تظلمك أو بلاغك مباشرةً عبر بوابة التظلمات المستقلة بمهلة رد ملزمة خلال 14 يوماً.
            </p>
            <Link to="/grievances" className="font-semibold text-primary underline">انتقل إلى بوابة التظلمات وبلاغات النزاهة ←</Link>
          </div>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); m.mutate(); }} className="space-y-4 rounded-2xl border border-border bg-card p-6">
          <F label="الاسم"><input required minLength={2} maxLength={120} value={f.name} onChange={(e) => set("name", e.target.value)} className={inp} /></F>
          <F label="البريد الإلكتروني"><input required type="email" maxLength={200} value={f.email} onChange={(e) => set("email", e.target.value)} className={inp} /></F>
          <F label="الموضوع"><input maxLength={200} value={f.subject} onChange={(e) => set("subject", e.target.value)} className={inp} /></F>
          <F label="الرسالة"><textarea required minLength={10} maxLength={4000} rows={5} value={f.message} onChange={(e) => set("message", e.target.value)} className={inp} /></F>
          <button disabled={m.isPending} type="submit" className="w-full rounded-lg bg-primary py-2.5 font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50">
            {m.isPending ? "..." : "إرسال"}
          </button>
        </form>
      </main>
      <SiteFooter />
    </div>
  );
}

const inp = "w-full rounded-lg border border-input bg-background px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring";
function F({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-1 block text-sm font-medium">{label}</span>{children}</label>;
}
