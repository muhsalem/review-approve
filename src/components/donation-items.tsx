import { Link } from "@tanstack/react-router";
import { CameraIcon, RepeatIcon, ShieldCheckIcon, WalletIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DONATION_ITEMS, FUND_LABEL, formatEGP } from "@/lib/donation-items";

export function DonationItemsGrid({ limit }: { limit?: number }) {
  const items = limit ? DONATION_ITEMS.slice(0, limit) : DONATION_ITEMS;
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((i) => (
        <article key={i.id} className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h3 className="font-bold">{i.title}</h3>
            {i.monthly && <RepeatIcon className="size-4 text-primary" aria-label="شهري" />}
          </div>
          <p className="mb-3 flex-1 text-sm text-muted-foreground">{i.outcome}</p>
          <div className="mb-1 text-xl font-black text-primary">
            {i.isPartialShare && i.price !== null && !i.monthly ? "قيمة السهم: " : ""}
            {formatEGP(i.price, i.monthly)}
          </div>
          {i.estimatedFullCostEGP ? (
            <p className="mb-3 text-[11px] font-medium text-muted-foreground">
              التكلفة الهندسية التقديرية للبند كاملاً: ~{i.estimatedFullCostEGP.toLocaleString("en-US")} ج.م
            </p>
          ) : (
            <div className="mb-3" />
          )}
          <Badge variant={i.fund === "sadaqah" ? "secondary" : "outline"} className="mb-2 w-fit whitespace-normal text-start">
            <ShieldCheckIcon className="size-3 shrink-0" /> {FUND_LABEL[i.fund]}
          </Badge>
          <p className="mb-4 flex items-start gap-1 text-xs text-muted-foreground">
            <CameraIcon className="mt-0.5 size-3 shrink-0" />إثبات التنفيذ: {i.proof}
          </p>
          <Button asChild><Link to="/donate">ساهم الآن</Link></Button>
        </article>
      ))}
    </div>
  );
}

export function PaymentNote() {
  return (
    <p className="flex items-start gap-2 rounded-xl border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
      <WalletIcon className="mt-0.5 size-4 shrink-0 text-primary" />
      <span>
        المبالغ المعروضة هي <strong>أسهم مساهمة جزئية بالجنيه المصري</strong> تتيح تشارك عدة متبرعين في استكمال التكلفة الهندسية الكاملة للمشروع. تخضع عملية التحصيل الإلكتروني والمصرفي (فوري، باي موب، إنستاباي، ميزة، والتحويل البنكي) لإصدار وإعلان رقم ترخيص جمع المال من وزارة التضامن الاجتماعي وفق القانون 149 لسنة 2019، ويُحظر تحصيل أي تبرعات نقدية باليد.
      </span>
    </p>
  );
}
