import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { subscribeNewsletter } from "@/lib/content.functions";
import { MailIcon } from "lucide-react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const fn = useServerFn(subscribeNewsletter);
  const m = useMutation({
    mutationFn: () => fn({ data: { email, locale: "ar" } }),
    onSuccess: () => { toast.success("تم الاشتراك — شكراً لك"); setEmail(""); },
    onError: (e: any) => toast.error(e.message ?? "تعذّر الاشتراك"),
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); if (email) m.mutate(); }} className="flex gap-2 max-w-md">
      <div className="relative flex-1">
        <MailIcon className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
          placeholder="بريدك الإلكتروني"
          className="w-full rounded-lg border border-input bg-background pr-9 pl-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>
      <button disabled={m.isPending || !email} type="submit"
        className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50">
        اشترك
      </button>
    </form>
  );
}
