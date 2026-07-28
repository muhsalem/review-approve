import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { listStories } from "@/lib/content.functions";
import { MapPinIcon } from "lucide-react";

const qo = queryOptions({ queryKey: ["stories"], queryFn: () => listStories() });

export const Route = createFileRoute("/stories")({
  head: () => ({
    meta: [
      { title: "قصص نجاح — سَكَن كريم" },
      { name: "description", content: "قصص حقيقية لأسر استعادت سكناً كريماً بفضل تبرعاتكم." },
      { property: "og:title", content: "قصص نجاح — سَكَن كريم" },
      { property: "og:description", content: "قبل وبعد — أثر ملموس على أرض الواقع." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(qo),
  component: StoriesPage,
});

function StoriesPage() {
  const { data: stories } = useSuspenseQuery(qo);
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-6xl px-4 py-10">
        <h1 className="text-3xl md:text-4xl font-black text-primary mb-2">قصص نجاح</h1>
        <p className="text-muted-foreground mb-8">قصص موثّقة لأسر تغيّرت حياتها.</p>
        {stories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-muted/30 p-12 text-center">
            <p className="text-lg font-semibold mb-2">لا توجد قصص منشورة بعد</p>
            <p className="text-sm text-muted-foreground">ستنشر القصص هنا فور اكتمال المشاريع وتوثيقها ميدانياً.</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {stories.map((s) => (
              <article key={s.id} className="rounded-2xl border border-border bg-card overflow-hidden shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-elevated)] transition-shadow">
                {(s.before_image_url || s.after_image_url) && (
                  <div className="grid grid-cols-2 gap-1 bg-muted">
                    {s.before_image_url && <div className="relative"><img src={s.before_image_url} alt="قبل" className="h-48 w-full object-cover" loading="lazy" /><span className="absolute top-2 right-2 rounded bg-black/60 text-white text-xs px-2 py-0.5">قبل</span></div>}
                    {s.after_image_url && <div className="relative"><img src={s.after_image_url} alt="بعد" className="h-48 w-full object-cover" loading="lazy" /><span className="absolute top-2 right-2 rounded bg-primary text-primary-foreground text-xs px-2 py-0.5">بعد</span></div>}
                  </div>
                )}
                <div className="p-5">
                  <h3 className="font-bold text-lg mb-1">{s.title}</h3>
                  {(s.country || s.city) && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                      <MapPinIcon className="h-3.5 w-3.5" />
                      {[s.city, s.country].filter(Boolean).join(" — ")}
                    </div>
                  )}
                  <p className="text-sm text-muted-foreground leading-relaxed">{s.summary}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
