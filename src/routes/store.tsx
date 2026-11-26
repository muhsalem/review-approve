import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { HeartHandshakeIcon, Loader2Icon, PackageOpenIcon } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ProductCard } from "@/components/product-card";
import { fetchProducts } from "@/lib/shopify";
import { DonationItemsGrid, PaymentNote } from "@/components/donation-items";
import { StoreImpactCounter } from "@/components/store-impact-counter";
import logo from "@/assets/mawa-logo-a.png";

export const Route = createFileRoute("/store")({
  head: () => ({
    meta: [
      { title: "متجر مَأوَى الخيري — كل شراء يبني أمانًا" },
      { name: "description", content: "متجر مَأوَى الخيري: منتجات يذهب ريعها لبناء وترميم مساكن الأسر المحتاجة بشفافية." },
      { property: "og:title", content: "متجر مَأوَى الخيري" },
      { property: "og:description", content: "اشترِ منتجًا وساهم في سكن كريم لأسرة محتاجة." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: StorePage,
});

function StorePage() {
  const { data, isLoading, error } = useQuery({ queryKey: ["shopify-products"], queryFn: () => fetchProducts(50) });

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section style={{ background: "var(--gradient-sand)" }} className="border-b border-border">
          <div className="mx-auto max-w-4xl px-4 py-14 text-center">
            <img src={logo} alt="شعار مَأوَى" width={120} height={120} className="mx-auto mb-5 h-24 w-auto" />
            <h1 className="text-3xl font-black text-primary md:text-5xl">متجر مَأوَى الخيري</h1>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
              كل منتج تشتريه يذهب ريعه لدعم برامج مَأوَى في البناء والترميم والمياه والطوارئ — بشفافية كاملة.
            </p>
            <p className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-secondary-foreground/80">
              <HeartHandshakeIcon className="h-4 w-4" /> مَأوَى... حيث يبدأ الأمان
            </p>
          </div>
        </section>
        <section className="mx-auto max-w-6xl space-y-6 px-4 py-12">
          <StoreImpactCounter />
          <h2 className="text-2xl font-bold">بنود التبرع</h2>
          <DonationItemsGrid />
          <PaymentNote />
        </section>
        <section className="mx-auto max-w-6xl px-4 pb-12">
          <h2 className="mb-6 text-2xl font-bold">منتجات المتجر</h2>
          {isLoading ? (
            <div className="flex justify-center py-20"><Loader2Icon className="h-8 w-8 animate-spin text-primary" /></div>
          ) : error ? (
            <p className="py-20 text-center text-destructive">تعذر تحميل المنتجات حاليًا. حاول لاحقًا.</p>
          ) : !data || data.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-20 text-center text-muted-foreground">
              <PackageOpenIcon className="h-12 w-12" />
              <p className="text-lg font-semibold">لا توجد منتجات بعد</p>
              <p className="text-sm">يمكنك التبرع ببنود التبرع أعلاه الآن.</p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.map((p) => <ProductCard key={p.node.id} product={p} />)}
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
