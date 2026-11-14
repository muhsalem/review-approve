import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeftIcon, Loader2Icon, PackageOpenIcon, ShoppingBagIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product-card";
import { fetchProducts } from "@/lib/shopify";

export function HomeStore() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["shopify-products"],
    queryFn: () => fetchProducts(50),
    retry: false,
    staleTime: 60_000,
  });

  return (
    <section aria-labelledby="home-store-title" className="border-y border-border bg-muted/30">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="mb-2 flex items-center gap-2 text-primary"><ShoppingBagIcon className="size-5" /><span className="text-sm font-semibold">ساهم في مأوى</span></div>
            <h2 id="home-store-title" className="text-2xl font-bold sm:text-3xl">متجر مَأوَى الخيري</h2>
          </div>
          <Button asChild variant="outline"><Link to="/store">تصفح المتجر <ArrowLeftIcon className="size-4" /></Link></Button>
        </div>
        {isLoading ? (
          <div role="status" className="flex items-center justify-center gap-3 py-12 text-muted-foreground"><Loader2Icon className="size-5 animate-spin" />جارٍ تحميل المنتجات…</div>
        ) : error ? (
          <div className="space-y-4 py-10 text-center"><p role="status" className="text-muted-foreground">تعذر تحميل المنتجات حاليًا.</p><Button variant="outline" onClick={() => void refetch()}>إعادة المحاولة</Button></div>
        ) : !data?.length ? (
          <div className="flex flex-col items-center gap-3 py-10 text-center text-muted-foreground"><PackageOpenIcon className="size-10" /><p className="font-semibold">لا توجد منتجات حاليًا</p><p className="text-sm" lang="en" dir="ltr">No products found</p></div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{data.slice(0, 3).map((product) => <ProductCard key={product.node.id} product={product} />)}</div>
        )}
      </div>
    </section>
  );
}