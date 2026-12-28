import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheckIcon, HardHatIcon, ScaleIcon, HeartHandshakeIcon } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BrandLogo } from "@/components/brand-logo";
import { AdequateHousing } from "@/components/adequate-housing";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "عن مؤسسة مَأوَى للإسكان التنموي والإنساني" },
      { name: "description", content: "الرؤية والرسالة والميثاق الهندسي وسياسة مجانية المساعدة لمؤسسة مَأوَى للإسكان التنموي والإنساني في مصر." },
      { property: "og:title", content: "عن مؤسسة مَأوَى للإسكان التنموي والإنساني" },
      { property: "og:description", content: "مؤسسة متخصصة في الترميم الإنشائي والصحي، ومَأوَى مُتاح لكبار السن وذوي الإعاقة، والاستقرار السكني، والإيواء الطارئ." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AboutPage,
});

const ENGINEERING_STANDARDS = [
  "فحص إنشائي مسبق موقّع من مهندس استشاري نقابي قبل أي أعمال تسقيف أو تدعيم، ورفض الترميم التجميلي للعقارات المحكوم بإزالتها.",
  "عزل مائي وحراري إلزامي للأسقف ودورات المياه مع اختبار غمر وميول صرف مطر تحمي المنزل لسنوات طويلة.",
  "تأمين لوحة الكهرباء بقاطع تسريب أرضي (RCD 30mA) وأسلاك نحاسية معتمدة داخل مواسير غاطسة لمنع الحرائق والصعق.",
  "تطبيق الكود المصري للإتاحة (ECP 306) في مساكن كبار السن وذوي الإعاقة (منحدرات، أبواب ≥ 85 سم، مقابض استناد، وأرضيات مانعة للانزلاق).",
  "صرف مستخلصات المقاولين على 4 مراحل مرتبطة بالإنجاز مع احتجاز 10% ضمان حسن تنفيذ وصيانة لمدة 12 شهراً كاملاً.",
];

function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="border-b border-border" style={{ background: "var(--gradient-sand)" }}>
          <div className="mx-auto max-w-4xl px-4 py-14 text-center">
            <BrandLogo large />
            <h1 className="mt-8 text-3xl font-black text-primary md:text-4xl">
              مؤسسة مَأوَى للإسكان التنموي والإنساني
            </h1>
            <p className="mt-3 text-xl font-bold text-secondary">السكن حق، والكرامة أساس.</p>
            <p className="mt-3 text-xs text-muted-foreground">
              مؤسسة أهلية مصرية غير هادفة للربح (قيد استكمال إجراءات الإشهار وفق قانون تنظيم ممارسة العمل الأهلي رقم 149 لسنة 2019 ولائحته التنفيذية رقم 104 لسنة 2021)
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-4 py-12 space-y-10">
          <div className="grid gap-6 md:grid-cols-2">
            <article className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-soft)]">
              <h2 className="text-xl font-bold text-primary mb-2">رؤيتنا</h2>
              <p className="text-sm leading-7 text-muted-foreground">
                أن تكون «مَأوَى» المؤسسة الأهلية الرائدة والمرجعية الأكثر موثوقية في مصر والمنطقة العربية في تأمين السكن الآمن والمستقر والمُتاح لكل أسرة أشد احتياجاً، بصونٍ كامل للكرامة الإنسانية.
              </p>
            </article>
            <article className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-soft)]">
              <h2 className="text-xl font-bold text-primary mb-2">رسالتنا</h2>
              <p className="text-sm leading-7 text-muted-foreground">
                حماية الأسر الأكثر هشاشة من مخاطر المساكن المتصدعة وغير الصحية وفقدان المأوى، عبر منظومة رقمية وميدانية شفافة للتقييم الاجتماعي والهندسي، وتنفيذ حلول الترميم الإنشائي والصحي، والإتاحة لكبار السن وذوي الإعاقة، والإيواء الانتقالي الطارئ، والاستقرار الإيجاري.
              </p>
            </article>
          </div>

          <div className="rounded-2xl border border-primary/25 bg-primary/5 p-6">
            <h2 className="flex items-center gap-2 text-xl font-bold text-primary mb-3">
              <HeartHandshakeIcon className="h-5 w-5" /> ميثاق مجانية المساعدة وصون الكرامة (سياسة ملزمة)
            </h2>
            <ul className="space-y-2.5 text-sm leading-7 text-muted-foreground list-disc pe-5">
              <li><strong>مجانية الخدمة 100%:</strong> تقديم الطلبات، والبحث الاجتماعي، والمعاينة الهندسية، وتنفيذ الدعم السكني مجانية بالكامل للأسر المستحقة. تبرعات الداعمين تموّل المساعدة دون رسوم على الأسرة، ويُحظر تقاضي أي رسوم أو عمولات أو التعامل عبر سماسرة أو وسطاء.</li>
              <li><strong>صون الخصوصية والوجه الإنساني:</strong> لا نجعل إظهار وجوه المستفيدين أو أطفالهم أو نشر أسمائهم شرطاً للحصول على الدعم أبداً؛ يقتصر التوثيق العلني على العناصر المعمارية قبل التدخل وبعده وبموافقة مستنيرة.</li>
              <li><strong>القرار البشري المسبَّب:</strong> مؤشر الأمن السكني (HSI) وأدوات الذكاء الاصطناعي أدوات فرز استشارية فقط، ويبقى قرار الاعتماد والصرف للجنة بشرية مختصة وموثّقاً بسبب مكتوب قابل للتظلم.</li>
              <li><strong>الصرف غير النقدي المباشر:</strong> تُصرف المخصصات مباشرةً للمقاول المعتمد أو المورد أو مالك العقار (في حالات منع الإخلاء) بعد التحقق الفاتوري والهندسي.</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-soft)]">
            <h2 className="flex items-center gap-2 text-xl font-bold text-primary mb-3">
              <HardHatIcon className="h-5 w-5" /> الميثاق الهندسي الإلزامي وجودة الإسكان
            </h2>
            <p className="text-sm text-muted-foreground mb-3">
              لا نعتمد الترميمات الشكلية قصيرة العمر؛ بل نلتزم بالأكواد المصرية للبناء والإتاحة لضمان استدامة المسكن وسلامة قاطنيه:
            </p>
            <ul className="space-y-2 text-sm leading-7 text-muted-foreground list-disc pe-5">
              {ENGINEERING_STANDARDS.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-muted/30 p-6">
            <div className="flex items-start gap-3 max-w-xl">
              <ScaleIcon className="h-6 w-6 text-primary shrink-0 mt-1" />
              <div>
                <h3 className="font-bold">الحوكمة، الشفافية، وحق التظلّم</h3>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  تخضع جميع العمليات لفصل الأوعية المالية والشرعية، ومنع تضارب المصالح حتى الدرجة الرابعة، وبوابة تظلمات وبلاغات نزاهة مستقلة بمهلة رد 14 يوماً.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 text-sm">
              <Link to="/transparency" className="rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground">لوحة الشفافية</Link>
              <Link to="/grievances" className="rounded-lg border border-input bg-card px-4 py-2 font-semibold hover:bg-accent">بوابة التظلمات</Link>
            </div>
          </div>
        </section>

        <AdequateHousing />
      </main>
      <SiteFooter />
    </div>
  );
}
