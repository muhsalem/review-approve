import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "عن المنصة — سَكَن كريم" },
      { name: "description", content: "من نحن، رسالتنا، ومنهجيتنا في العمل الخيري السكني." },
      { property: "og:title", content: "عن سَكَن كريم" },
      { property: "og:description", content: "منصة تكافلية عالمية بمنهجية شرعية وحوكمة شفافة." },
    ],
  }),
  component: () => (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-3xl px-4 py-12 prose prose-neutral rtl:text-right">
        <h1 className="text-3xl md:text-4xl font-black text-primary mb-4">عن سَكَن كريم</h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          "سَكَن كريم" منصة تكافلية عالمية تربط المتبرعين بمشاريع سكنية موثّقة —
          بناءً، ترميماً، وكفالة إيجار، وإغاثة كوارث — تحت إشراف شرعي مستقل، وبمعمارية شفافة
          تحفظ كرامة المستفيد وأمانة المتبرع.
        </p>
        <h2 className="mt-8 text-xl font-bold">منهجيتنا</h2>
        <ul className="mt-3 space-y-2 text-muted-foreground">
          <li>لا نعرض أرقاماً أو حملات إلا بعد اعتماد فريق المراجعة.</li>
          <li>بيانات المستفيدين محمية بسياسات وصول قاعدية (RLS) صارمة.</li>
          <li>كل عملية إدارية مسجّلة في سجل تدقيق داخلي.</li>
          <li>التبرعات ستُعالج عبر بوابة دفع موثّقة (Stripe) مع إيصالات رسمية.</li>
        </ul>
        <p className="mt-8 text-sm text-muted-foreground">
          هذه نسخة تشغيلية أولية للمنصة — البنية جاهزة، والمحتوى يُبنى تدريجياً مع كل حملة معتمدة.
        </p>
      </main>
      <SiteFooter />
    </div>
  ),
});
