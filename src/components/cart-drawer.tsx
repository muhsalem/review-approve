import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ShoppingBagIcon, MinusIcon, PlusIcon, Trash2Icon, ExternalLinkIcon, Loader2Icon } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { formatPrice } from "@/lib/shopify";

export function CartDrawer() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { items, isLoading, isSyncing, updateQuantity, removeItem, getCheckoutUrl, syncCart } = useCartStore();
  useEffect(() => setMounted(true), []);
  useEffect(() => { if (open) syncCart(); }, [open, syncCart]);

  const totalItems = mounted ? items.reduce((s, i) => s + i.quantity, 0) : 0;
  const total = items.reduce((s, i) => s + parseFloat(i.price.amount) * i.quantity, 0);
  const currency = items[0]?.price.currencyCode || "EGP";

  const checkout = () => {
    const url = getCheckoutUrl();
    if (url) { window.open(url, "_blank"); setOpen(false); }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button aria-label="سلة المتجر" className="relative inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-accent">
          <ShoppingBagIcon className="h-5 w-5" />
          {totalItems > 0 && (
            <span className="absolute -top-1 -left-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">{totalItems}</span>
          )}
        </button>
      </SheetTrigger>
      <SheetContent side="left" className="flex h-full w-full flex-col sm:max-w-md" dir="rtl">
        <SheetHeader>
          <SheetTitle>سلة متجر مَأوَى</SheetTitle>
          <SheetDescription>{totalItems === 0 ? "السلة فارغة" : `${totalItems} منتج في السلة`}</SheetDescription>
        </SheetHeader>
        {items.length === 0 ? (
          <div className="flex flex-1 items-center justify-center text-muted-foreground">
            <ShoppingBagIcon className="h-12 w-12 opacity-40" />
          </div>
        ) : (
          <>
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto py-4">
              {items.map((item) => {
                const img = item.product.node.images?.edges?.[0]?.node;
                return (
                  <div key={item.variantId} className="flex gap-3">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-md bg-muted">
                      {img && <img src={img.url} alt={item.product.node.title} className="h-full w-full object-cover" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="truncate font-semibold">{item.product.node.title}</h4>
                      <p className="text-xs text-muted-foreground">{item.selectedOptions.map((o) => o.value).join(" • ")}</p>
                      <p className="text-sm font-bold text-primary">{formatPrice(item.price.amount, item.price.currencyCode)}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <button onClick={() => removeItem(item.variantId)} aria-label="حذف" className="text-muted-foreground hover:text-destructive"><Trash2Icon className="h-4 w-4" /></button>
                      <div className="flex items-center gap-1">
                        <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => updateQuantity(item.variantId, item.quantity - 1)}><MinusIcon className="h-3 w-3" /></Button>
                        <span className="w-6 text-center text-sm">{item.quantity}</span>
                        <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => updateQuantity(item.variantId, item.quantity + 1)}><PlusIcon className="h-3 w-3" /></Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="space-y-3 border-t border-border pt-4">
              <div className="flex items-center justify-between">
                <span className="font-semibold">الإجمالي</span>
                <span className="text-xl font-black">{formatPrice(total.toString(), currency)}</span>
              </div>
              <p className="text-xs text-muted-foreground">يذهب ريع المتجر لدعم برامج مَأوَى السكنية.</p>
              <Button onClick={checkout} size="lg" className="w-full" disabled={isLoading || isSyncing}>
                {isLoading || isSyncing ? <Loader2Icon className="h-4 w-4 animate-spin" /> : <><ExternalLinkIcon className="ml-2 h-4 w-4" />إتمام الشراء</>}
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
