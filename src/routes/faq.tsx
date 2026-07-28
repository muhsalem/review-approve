import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { listFaqs } from "@/lib/content.functions";
import { ChevronDownIcon } from "lucide-react";

const qo = queryOptions({ queryKey: ["faqs"], queryFn: () => listFaqs() });

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "أسئلة شائعة — سَكَن كريم" },
      { name: "description", content: "إجابات على الأسئلة الأكثر شيوعاً حول التبرع وطلبات المساعدة والشفافية." },
      { property: "og:title", content: "أسئلة شائعة — سَكَن كريم" },
      { property: "og:description", content: "كل ما تحتاج معرفته للبدء." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(qo),
  component: FaqPage,
});

function FaqPage() {
  const { data: faqs } = useSuspenseQuery(qo);
  const [open, setOpen] = useState<string | null>(null);
  const grouped = faqs.reduce<Record<string, typeof faqs>>((acc, f) => {
    const k = f.category || "عام";
    (acc[k] ||= []).push(f);
    return acc;
  }, {});

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-3xl md:text-4xl font-black text-primary mb-2">أسئلة شائعة</h1>
        <p className="text-muted-foreground mb-8">لم تجد إجابتك؟ راسلنا عبر <a href="/contact" className="text-primary underline">صفحة التواصل</a>.</p>
        {Object.entries(grouped).map(([cat, items]) => (
          <section key={cat} className="mb-8">
            <h2 className="text-lg font-bold mb-3 text-primary">{cat}</h2>
            <ul className="space-y-2">
              {items.map((f) => {
                const isOpen = open === f.id;
                return (
                  <li key={f.id} className="rounded-xl border border-border bg-card overflow-hidden">
                    <button
                      onClick={() => setOpen(isOpen ? null : f.id)}
                      className="w-full flex items-center justify-between gap-3 p-4 text-right hover:bg-accent/50 transition-colors"
                    >
                      <span className="font-semibold">{f.question}</span>
                      <ChevronDownIcon className={`h-5 w-5 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                    </button>
                    {isOpen && <div className="px-4 pb-4 text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">{f.answer}</div>}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </main>
      <SiteFooter />
    </div>
  );
}
