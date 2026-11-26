import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CameraIcon, RepeatIcon, ShieldCheckIcon, WalletIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { DONATION_ITEMS, FUND_LABEL, formatEGP } from "@/lib/donation-items";

export function ImpactStrip() {
  const { data } = useQuery({
    queryKey: ["public-impact-stats"],
    queryFn: async () => { const { data } = await supabase.rpc("public_impact_stats"); return data?.[0] ?? null; },
    staleTime: 60_000, retry: false,
  });
  const stats = [
    { label: "حالة معتمدة", value: data?.approved_cases },
    { label: "متبرع", value: data?.donors_count },
    { label: "جنيه جُمعت", value: data?.donations_total },
    { label: "حملة مكتملة", value: data?.campaigns_completed },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="rounded-xl border border-border bg-card p-4 text-center">
          <div className="text-2xl font-black text-primary">{s.value == null ? "—" : Number(s.value).toLocaleString("en-US")}</div>
          <div className="text-xs text-muted-foreground">{s.label}</div>
        </div>
      ))}
    </div>
  );
}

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
          <div className="mb-3 text-xl font-black text-primary">{formatEGP(i.price, i.monthly)}</div>
          <Badge variant={i.fund === "sadaqah" ? "secondary" : "outline"} className="mb-2 w-fit whitespace-normal text-start">
            <ShieldCheckIcon className="size-3" /> {FUND_LABEL[i.fund]}
          </Badge>
          <p className="mb-4 flex items-start gap-1 text-xs text-muted-foreground"><CameraIcon className="mt-0.5 size-3 shrink-0" />إثبات التنفيذ: {i.proof}</p>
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
      الدفع بالبطاقة متاح عند التبرع. وسائل الدفع المحلية (فوري، إنستاباي، المحافظ الإلكترونية) قيد التفعيل. الأسعار مساهمات مقترحة وليست التكلفة الكاملة للتنفيذ، ولا نعرض صور المستفيدين أو بياناتهم.
    </p>
  );
}
