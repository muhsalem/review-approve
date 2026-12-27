import { Link } from "@tanstack/react-router";
import { NewsletterForm } from "@/components/newsletter-form";
import { Toaster } from "sonner";
import { BrandLogo } from "@/components/brand-logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-muted/40 mt-16">
      <Toaster richColors position="top-center" />
      <div className="mx-auto max-w-6xl px-4 py-12 grid gap-8 md:grid-cols-4 text-sm">
        <div className="md:col-span-1">
          <div className="mb-4"><BrandLogo /></div>
          <p className="text-muted-foreground leading-relaxed">
            مؤسسة مَأوَى للإسكان التنموي والإنساني. نربط الاحتياج بالحل الهندسي والتمويل والتنفيذ الموثّق، لنحفظ كرامة الأسرة ونبني أماناً يدوم.
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            جميع خدمات التقييم والمساعدة السكنية مجانية 100% بلا وسطاء.
          </p>
        </div>
        <div>
          <div className="font-semibold mb-3">البرامج والحوكمة</div>
          <ul className="space-y-2 text-muted-foreground">
            <li><Link to="/programs" className="hover:text-primary">برامج الدعم السكني</Link></li>
            <li><Link to="/campaigns" className="hover:text-primary">الحملات المعتمدة</Link></li>
            <li><Link to="/transparency" className="hover:text-primary">الشفافية والأوعية الخمسة</Link></li>
            <li><Link to="/distribution" className="hover:text-primary">أين تذهب تبرعاتك؟</Link></li>
            <li><Link to="/grievances" className="hover:text-primary font-medium text-primary">بوابة التظلمات وبلاغات النزاهة</Link></li>
          </ul>
        </div>
        <div>
          <div className="font-semibold mb-3">المشاركة والخدمات</div>
          <ul className="space-y-2 text-muted-foreground">
            <li><Link to="/apply" className="hover:text-primary">طلب مساعدة سكنية</Link></li>
            <li><Link to="/donate" className="hover:text-primary">ساهم الآن</Link></li>
            <li><Link to="/zakat" className="hover:text-primary">حاسبة الزكاة الشرعية (ج.م)</Link></li>
            <li><Link to="/csr" className="hover:text-primary">شراكات الشركات (CSR)</Link></li>
            <li><Link to="/about" className="hover:text-primary">عن المؤسسة والميثاق الهندسي</Link></li>
            <li><Link to="/contact" className="hover:text-primary">تواصل معنا</Link></li>
          </ul>
        </div>
        <div>
          <div className="font-semibold mb-3">النشرة البريدية</div>
          <p className="text-muted-foreground mb-3 text-xs leading-relaxed">
            اشترك ليصلك تقارير الأثر الدورية والحملات المعتمدة.
          </p>
          <NewsletterForm />
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground px-4">
        © {new Date().getFullYear()} مؤسسة مَأوَى للإسكان التنموي والإنساني (قيد الإشهار وفق القانون 149 لسنة 2019 — مصر) · السكن حق، والكرامة أساس.
      </div>
    </footer>
  );
}
