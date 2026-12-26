import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { HowWeWorkSteps } from "@/components/how-we-work-steps";
import { BrandLogo } from "@/components/brand-logo";
import { AdequateHousing } from "@/components/adequate-housing";

export const Route = createFileRoute("/how-we-work")({
  head: () => ({
    meta: [
      { title: "كيف نعمل؟ — مَأوَى | ست مراحل نحو سكن آمن" },
      { name: "description", content: "من اكتشاف الاحتياج حتى قياس الأثر: ست مراحل واضحة يتبعها مَأوَى لكل مشروع سكني، بشفافية وكرامة." },
      { property: "og:title", content: "كيف نعمل؟ — مَأوَى" },
      { property: "og:description", content: "ست مراحل واضحة من الاحتياج إلى الأثر، بقرار بشري وتتبع كامل للتبرعات." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HowWeWorkPage,
});

function HowWeWorkPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section style={{ background: "var(--gradient-sand)" }} className="border-b border-border">
          <div className="mx-auto max-w-4xl px-4 py-8 text-center sm:py-16">
            <div className="mb-6"><BrandLogo large /></div>
            <h1 className="text-3xl md:text-5xl font-black text-primary">كيف نعمل؟</h1>
            <p className="mt-3 text-lg font-semibold text-secondary">السكن حق، والكرامة أساس.</p>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
              كل مشروع يمر بست مراحل واضحة. الكرامة أولًا، ثم المساعدة، وكل قرار موثّق بسبب مكتوب.
            </p>
          </div>
        </section>
        <section className="mx-auto max-w-6xl px-4 py-14">
          <HowWeWorkSteps />
          <div className="mt-10 grid gap-3 sm:flex sm:flex-wrap sm:justify-center">
            <Link to="/apply" className="rounded-lg bg-primary px-6 py-3 font-bold text-primary-foreground hover:opacity-90">اطلب مساعدة سكنية</Link>
            <Link to="/distribution" className="rounded-lg border border-input bg-card px-6 py-3 font-semibold hover:bg-accent">أين تذهب تبرعاتك؟</Link>
          </div>
        </section>
        <AdequateHousing />
      </main>
      <SiteFooter />
    </div>
  );
}
