import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeftIcon, ShoppingBagIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product-card";
import { fetchProducts } from "@/lib/shopify";
import { DonationItemsGrid } from "@/components/donation-items";
import { StoreImpactCounter } from "@/components/store-impact-counter";

export function HomeStore() {
  const { data, isLoading, error } = useQuery({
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
        <div className="mb-8"><StoreImpactCounter /></div>
        <DonationItemsGrid limit={4} />
        {!isLoading && !error && data && data.length > 0 && (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{data.slice(0, 3).map((product) => <ProductCard key={product.node.id} product={product} />)}</div>
        )}
      </div>
    </section>
  );
}