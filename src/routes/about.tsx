import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BrandLogo } from "@/components/brand-logo";
import { AdequateHousing } from "@/components/adequate-housing";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "عن مؤسسة مَأوَى — منصة الإسكان الإنساني" },
      { name: "description", content: "رسالة مؤسسة مَأوَى: السكن المناسب حق لكل إنسان، والكرامة أساس كل حل سكني." },
      { property: "og:title", content: "عن مؤسسة مَأوَى" },
      { property: "og:description", content: "نربط الاحتياج بالتقييم والحل والتمويل والتنفيذ والتحقق والأثر." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="border-b border-border" style={{ background: "var(--gradient-sand)" }}>
          <div className="mx-auto max-w-3xl px-4 py-14 text-center">
            <BrandLogo large />
            <h1 className="mt-8 text-3xl font-black text-primary md:text-4xl">عن مؤسسة مَأوَى</h1>
            <p className="mt-4 text-xl font-bold text-secondary">السكن حق، والكرامة أساس.</p>
          </div>
        </section>
        <section className="mx-auto max-w-3xl px-4 py-12">
          <h2 className="text-2xl font-bold text-primary">منصة الإسكان الإنساني</h2>
          <p className="mt-4 text-lg leading-8 text-muted-foreground">نؤمن بأن السكن المناسب ليس رفاهية، بل حق لكل إنسان وأساس للصحة والأمان والاستقرار. تربط مَأوَى الأسر المحتاجة بالداعمين والشركاء والمهنيين لتطوير حلول للبناء والترميم والمياه والإتاحة والطوارئ.</p>
          <h2 className="mt-9 text-xl font-bold text-primary">الإنسان أولًا، من الاحتياج إلى الأثر</h2>
          <ul className="mt-4 space-y-3 leading-7 text-muted-foreground">
            <li>نحفظ خصوصية الأسرة، ولا نجعل إظهار صور المستفيدين شرطًا للمساعدة.</li>
            <li>نقيّم الاحتياج اجتماعيًا وفنيًا؛ ويبقى قرار الاستحقاق لمراجع بشري.</li>
            <li>نضع حلًا يناسب الأسرة، ونتابع التمويل والتنفيذ والتحقق من الجودة.</li>
            <li>نقيس تحسّن السكن ونوثّق القرارات وأسبابها، لنحفظ أمانة الدعم.</li>
          </ul>
        </section>
        <AdequateHousing />
      </main>
      <SiteFooter />
    </div>
  ),
});
