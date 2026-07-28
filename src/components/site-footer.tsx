import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-muted/40 mt-16">
      <div className="mx-auto max-w-6xl px-4 py-10 grid gap-8 md:grid-cols-3 text-sm">
        <div>
          <div className="font-bold text-primary text-lg mb-2">سَكَن كريم</div>
          <p className="text-muted-foreground leading-relaxed">
            منصة تكافلية عالمية للسكن الكريم — بناء، ترميم، كفالة إيجار، وإغاثة كوارث،
            مع شفافية كاملة وحوكمة شرعية.
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            هذه نسخة تشغيلية أولية. الأرقام والحملات تعرض بيانات حقيقية فقط — لا يوجد محتوى مركّب.
          </p>
        </div>
        <div>
          <div className="font-semibold mb-2">روابط</div>
          <ul className="space-y-1.5 text-muted-foreground">
            <li><Link to="/campaigns" className="hover:text-primary">الحملات</Link></li>
            <li><Link to="/transparency" className="hover:text-primary">تقارير الشفافية</Link></li>
            <li><Link to="/apply" className="hover:text-primary">طلب مساعدة</Link></li>
            <li><Link to="/about" className="hover:text-primary">عن المنصة</Link></li>
          </ul>
        </div>
        <div>
          <div className="font-semibold mb-2">الحوكمة</div>
          <ul className="space-y-1.5 text-muted-foreground">
            <li>هيئة شرعية مستقلة (قيد التوثيق)</li>
            <li>تدقيق مالي سنوي (قيد التعيين)</li>
            <li>سياسة حماية البيانات</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} سَكَن كريم — Global Shelter Network
      </div>
    </footer>
  );
}
