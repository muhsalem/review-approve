import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { listPartners } from "@/lib/content.functions";
import { HandshakeIcon } from "lucide-react";

const qo = queryOptions({ queryKey: ["partners"], queryFn: () => listPartners() });

export const Route = createFileRoute("/partners")({
  head: () => ({
    meta: [
      { title: "الشركاء والداعمون — سَكَن كريم" },
      { name: "description", content: "شركاؤنا في تحقيق أثر مستدام." },
      { property: "og:title", content: "الشركاء — سَكَن كريم" },
      { property: "og:description", content: "منظمات ومؤسسات تعمل معنا." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(qo),
  component: PartnersPage,
});

function PartnersPage() {
  const { data: partners } = useSuspenseQuery(qo);
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-6xl px-4 py-10">
        <h1 className="text-3xl md:text-4xl font-black text-primary mb-2">الشركاء والداعمون</h1>
        <p className="text-muted-foreground mb-8">نعمل مع منظمات محلية ودولية موثوقة لضمان وصول المساعدة إلى مستحقيها.</p>
        <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
          {partners.map((p) => (
            <a key={p.id} href={p.website_url ?? "#"} target={p.website_url ? "_blank" : undefined} rel="noopener noreferrer"
               className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card p-6 hover:shadow-[var(--shadow-elevated)] transition-shadow">
              {p.logo_url ? (
                <img src={p.logo_url} alt={p.name} className="h-16 w-auto object-contain" loading="lazy" />
              ) : (
                <HandshakeIcon className="h-10 w-10 text-primary" />
              )}
              <span className="text-sm font-semibold text-center">{p.name}</span>
            </a>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
