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
            لأن السكن المناسب حق لكل إنسان. نربط الاحتياج بالحل والتمويل والتنفيذ، لنحفظ كرامة الأسرة ونبني أمانًا يدوم.
          </p>
        </div>
        <div>
          <div className="font-semibold mb-3">المنصة</div>
          <ul className="space-y-2 text-muted-foreground">
            <li><Link to="/campaigns" className="hover:text-primary">الحملات</Link></li>
            <li><Link to="/stories" className="hover:text-primary">قصص نجاح</Link></li>
            <li><Link to="/transparency" className="hover:text-primary">الشفافية</Link></li>
            <li><Link to="/partners" className="hover:text-primary">الشركاء</Link></li>
          </ul>
        </div>
        <div>
          <div className="font-semibold mb-3">تفاعل</div>
          <ul className="space-y-2 text-muted-foreground">
            <li><Link to="/apply" className="hover:text-primary">طلب مساعدة</Link></li>
            <li><Link to="/zakat" className="hover:text-primary">حاسبة الزكاة</Link></li>
            <li><Link to="/faq" className="hover:text-primary">أسئلة شائعة</Link></li>
            <li><Link to="/contact" className="hover:text-primary">تواصل معنا</Link></li>
            <li><Link to="/about" className="hover:text-primary">عن المنصة</Link></li>
          </ul>
        </div>
        <div>
          <div className="font-semibold mb-3">النشرة البريدية</div>
          <p className="text-muted-foreground mb-3 text-xs leading-relaxed">
            اشترك ليصلك آخر الحملات والقصص والتقارير.
          </p>
          <NewsletterForm />
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} مؤسسة مَأوَى · منصة الإسكان الإنساني · السكن حق، والكرامة أساس.
      </div>
    </footer>
  );
}
