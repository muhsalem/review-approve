import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Loader2Icon, ArrowRightIcon } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { fetchProductByHandle, formatPrice } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";

export const Route = createFileRoute("/product/$handle")({
  head: () => ({
    meta: [
      { title: "منتج — متجر مَأوَى الخيري" },
      { name: "description", content: "تفاصيل منتج من متجر مَأوَى الخيري؛ ريعه لدعم السكن الكريم." },
      { property: "og:title", content: "منتج من متجر مَأوَى الخيري" },
      { property: "og:description", content: "اشترِ وساهم في سكن آمن لأسرة محتاجة." },
      { property: "og:type", content: "product" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProductPage,
});

function ProductPage() {
  const { handle } = Route.useParams();
  const { data: product, isLoading } = useQuery({ queryKey: ["shopify-product", handle], queryFn: () => fetchProductByHandle(handle) });
  const [variantIdx, setVariantIdx] = useState(0);
  const [imgIdx, setImgIdx] = useState(0);
  const addItem = useCartStore((s) => s.addItem);
  const cartLoading = useCartStore((s) => s.isLoading);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
        <Link to="/store" className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
          <ArrowRightIcon className="h-4 w-4" /> العودة إلى المتجر
        </Link>
        {isLoading ? (
          <div className="flex justify-center py-20"><Loader2Icon className="h-8 w-8 animate-spin text-primary" /></div>
        ) : !product ? (
          <p className="py-20 text-center text-muted-foreground">المنتج غير موجود.</p>
        ) : (() => {
          const p = product.node;
          const variants = p.variants.edges.map((e) => e.node);
          const v = variants[variantIdx];
          const images = p.images.edges.map((e) => e.node);
          return (
            <div className="grid gap-10 md:grid-cols-2">
              <div>
                <div className="aspect-square overflow-hidden rounded-2xl bg-muted">
                  {images[imgIdx] && <img src={images[imgIdx].url} alt={images[imgIdx].altText || p.title} className="h-full w-full object-cover" />}
                </div>
                {images.length > 1 && (
                  <div className="mt-3 flex gap-2">
                    {images.map((im, i) => (
                      <button key={im.url} onClick={() => setImgIdx(i)} className={`h-16 w-16 overflow-hidden rounded-md border-2 ${i === imgIdx ? "border-primary" : "border-transparent"}`}>
                        <img src={im.url} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="space-y-5">
                <h1 className="text-3xl font-black">{p.title}</h1>
                {v && <p className="text-2xl font-black text-primary">{formatPrice(v.price.amount, v.price.currencyCode)}</p>}
                <p className="whitespace-pre-line text-muted-foreground">{p.description}</p>
                {variants.length > 1 && (
                  <div className="flex flex-wrap gap-2">
                    {variants.map((vv, i) => (
                      <button key={vv.id} onClick={() => setVariantIdx(i)} disabled={!vv.availableForSale}
                        className={`rounded-md border px-3 py-1.5 text-sm ${i === variantIdx ? "border-primary bg-accent font-semibold" : "border-input"} disabled:opacity-40`}>
                        {vv.title}
                      </button>
                    ))}
                  </div>
                )}
                <Button size="lg" className="w-full md:w-auto" disabled={!v?.availableForSale || cartLoading}
                  onClick={async () => {
                    if (!v) return;
                    await addItem({ product, variantId: v.id, variantTitle: v.title, price: v.price, quantity: 1, selectedOptions: v.selectedOptions || [] });
                    toast.success("أُضيف إلى السلة", { position: "top-center" });
                  }}>
                  {cartLoading ? <Loader2Icon className="h-4 w-4 animate-spin" /> : v?.availableForSale === false ? "نفد المخزون" : "أضف إلى السلة"}
                </Button>
                <p className="rounded-lg bg-accent/50 p-3 text-sm text-muted-foreground">ريع هذا المنتج يدعم برامج مَأوَى للسكن الكريم.</p>
              </div>
            </div>
          );
        })()}
      </main>
      <SiteFooter />
    </div>
  );
}
