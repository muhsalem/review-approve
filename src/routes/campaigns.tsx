import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { listActiveCampaigns } from "@/lib/campaigns.functions";
import { MapPinIcon, SearchIcon } from "lucide-react";

const qo = queryOptions({ queryKey: ["campaigns", "active"], queryFn: () => listActiveCampaigns() });

const CATEGORIES = [
  { v: "all", l: "الكل" },
  { v: "build", l: "بناء" },
  { v: "renovation", l: "ترميم" },
  { v: "rent_sponsorship", l: "كفالة إيجار" },
  { v: "disaster_relief", l: "إغاثة" },
  { v: "islamic_finance", l: "تمويل إسلامي" },
  { v: "other", l: "أخرى" },
] as const;

export const Route = createFileRoute("/campaigns")({
  head: () => ({
    meta: [
      { title: "الحملات — سَكَن كريم" },
      { name: "description", content: "استعرض الحملات النشطة والمكتملة على منصة سَكَن كريم." },
      { property: "og:title", content: "الحملات — سَكَن كريم" },
      { property: "og:description", content: "حملات بناء وترميم وكفالة إيجار وإغاثة معتمدة." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(qo),
  component: CampaignsPage,
});

function CampaignsPage() {
  const { data: res } = useSuspenseQuery(qo);
  const all = res.data;

  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("all");
  const [country, setCountry] = useState<string>("all");
  const [sort, setSort] = useState<"newest" | "funded" | "least">("newest");

  const countries = useMemo(() => Array.from(new Set(all.map((c) => c.country).filter(Boolean))) as string[], [all]);

  const filtered = useMemo(() => {
    let list = all.slice();
    if (q.trim()) {
      const s = q.trim().toLowerCase();
      list = list.filter((c) => c.title.toLowerCase().includes(s) || c.summary.toLowerCase().includes(s));
    }
    if (cat !== "all") list = list.filter((c) => c.category === cat);
    if (country !== "all") list = list.filter((c) => c.country === country);
    if (sort === "funded") list.sort((a, b) => Number(b.raised_amount) - Number(a.raised_amount));
    else if (sort === "least") list.sort((a, b) => (Number(a.raised_amount) / Math.max(1, Number(a.goal_amount))) - (Number(b.raised_amount) / Math.max(1, Number(b.goal_amount))));
    return list;
  }, [all, q, cat, country, sort]);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-6xl px-4 py-10">
        <h1 className="text-3xl md:text-4xl font-black text-primary mb-2">الحملات</h1>
        <p className="text-muted-foreground mb-6">فقط الحملات المعتمدة والمنشورة تظهر هنا.</p>

        <div className="rounded-2xl border border-border bg-card p-4 mb-6 space-y-3">
          <div className="relative">
            <SearchIcon className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث بالعنوان أو الوصف..."
              className="w-full rounded-lg border border-input bg-background pr-9 pl-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            <select value={cat} onChange={(e) => setCat(e.target.value)} className="rounded-lg border border-input bg-background px-3 py-2 text-sm">
              {CATEGORIES.map((c) => <option key={c.v} value={c.v}>{c.l}</option>)}
            </select>
            <select value={country} onChange={(e) => setCountry(e.target.value)} className="rounded-lg border border-input bg-background px-3 py-2 text-sm">
              <option value="all">كل الدول</option>
              {countries.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={sort} onChange={(e) => setSort(e.target.value as any)} className="rounded-lg border border-input bg-background px-3 py-2 text-sm">
              <option value="newest">الأحدث</option>
              <option value="funded">الأكثر تمويلاً</option>
              <option value="least">الأقل تمويلاً (تحتاج دعمك)</option>
            </select>
          </div>
          <div className="text-xs text-muted-foreground">{filtered.length} حملة</div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-muted/30 p-12 text-center">
            <p className="text-lg font-semibold mb-2">لا توجد حملات مطابقة</p>
            <p className="text-sm text-muted-foreground">جرّب تعديل الفلاتر أو البحث بكلمة أخرى.</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((c) => (
              <Link key={c.id} to="/campaigns/$slug" params={{ slug: c.slug }}
                className="group rounded-2xl border border-border bg-card overflow-hidden shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-elevated)] transition-shadow">
                {c.cover_image_url ? (
                  <img src={c.cover_image_url} alt={c.title} className="h-40 w-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" width={600} height={240} />
                ) : (
                  <div className="h-40 w-full bg-gradient-to-br from-primary/20 to-secondary/20" />
                )}
                <div className="p-5">
                  <h3 className="font-bold text-lg mb-1 group-hover:text-primary transition-colors">{c.title}</h3>
                  {(c.country || c.city) && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                      <MapPinIcon className="h-3.5 w-3.5" />
                      {[c.city, c.country].filter(Boolean).join(" — ")}
                    </div>
                  )}
                  <p className="text-sm text-muted-foreground line-clamp-3 mb-4">{c.summary}</p>
                  <Progress raised={Number(c.raised_amount)} goal={Number(c.goal_amount)} currency={c.currency} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

function Progress({ raised, goal, currency }: { raised: number; goal: number; currency: string }) {
  const pct = goal > 0 ? Math.min(100, Math.round((raised / goal) * 100)) : 0;
  return (
    <div>
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-2 flex justify-between text-xs">
        <span className="font-semibold text-primary">{raised.toLocaleString("en")} {currency}</span>
        <span className="text-muted-foreground">{pct}% من {goal.toLocaleString("en")}</span>
      </div>
    </div>
  );
}
