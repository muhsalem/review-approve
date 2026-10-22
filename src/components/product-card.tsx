import { Link } from "@tanstack/react-router";
import { Loader2Icon, ShoppingBagIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/stores/cartStore";
import { formatPrice, type ShopifyProduct } from "@/lib/shopify";

export function ProductCard({ product }: { product: ShopifyProduct }) {
  const addItem = useCartStore((s) => s.addItem);
  const isLoading = useCartStore((s) => s.isLoading);
  const p = product.node;
  const variant = p.variants.edges[0]?.node;
  const img = p.images.edges[0]?.node;

  const add = async () => {
    if (!variant) return;
    await addItem({ product, variantId: variant.id, variantTitle: variant.title, price: variant.price, quantity: 1, selectedOptions: variant.selectedOptions || [] });
    toast.success("أُضيف إلى السلة", { description: p.title, position: "top-center" });
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition hover:shadow-md">
      <Link to="/product/$handle" params={{ handle: p.handle }} className="block aspect-square overflow-hidden bg-muted">
        {img ? <img src={img.url} alt={img.altText || p.title} loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" />
          : <div className="flex h-full items-center justify-center text-muted-foreground"><ShoppingBagIcon className="h-10 w-10" /></div>}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Link to="/product/$handle" params={{ handle: p.handle }} className="font-bold hover:text-primary">{p.title}</Link>
        <p className="line-clamp-2 text-sm text-muted-foreground">{p.description}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <span className="font-black text-primary">{formatPrice(p.priceRange.minVariantPrice.amount, p.priceRange.minVariantPrice.currencyCode)}</span>
          <Button size="sm" onClick={add} disabled={isLoading || !variant?.availableForSale}>
            {isLoading ? <Loader2Icon className="h-4 w-4 animate-spin" /> : variant?.availableForSale === false ? "نفد" : "أضف للسلة"}
          </Button>
        </div>
      </div>
    </div>
  );
}
