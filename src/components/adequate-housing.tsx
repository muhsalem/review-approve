import { ShieldCheckIcon, DropletsIcon, HomeIcon, AccessibilityIcon, MapPinIcon, HeartHandshakeIcon, LandmarkIcon } from "lucide-react";

const criteria = [
  { icon: ShieldCheckIcon, title: "أمان الحيازة", body: "استقرار السكن والحماية من الإخلاء التعسفي." },
  { icon: DropletsIcon, title: "خدمات أساسية", body: "مياه آمنة، صرف صحي، كهرباء ومرافق صحية مناسبة." },
  { icon: HeartHandshakeIcon, title: "القدرة على تحمّل التكلفة", body: "ألا يضطر الإنسان للاختيار بين السكن وبقية احتياجاته الأساسية." },
  { icon: HomeIcon, title: "السلامة والصلاحية للسكن", body: "بناء آمن ومساحة مناسبة وحماية من الرطوبة والحرارة والمخاطر." },
  { icon: AccessibilityIcon, title: "الإتاحة للجميع", body: "سكن يلائم كبار السن والأشخاص ذوي الإعاقة واحتياجات الأسرة." },
  { icon: MapPinIcon, title: "موقع مناسب", body: "قرب الخدمات وفرص العمل والتعليم والرعاية، بعيدًا عن مصادر الخطر." },
  { icon: LandmarkIcon, title: "الملاءمة الثقافية", body: "احترام الخصوصية وثقافة الأسرة وطريقة حياتها." },
];

export function AdequateHousing() {
  return (
    <section className="border-y border-border bg-sand/50">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
        <div className="mb-9 max-w-2xl">
          <span className="text-sm font-bold text-secondary">الكرامة تبدأ من البيت</span>
          <h2 className="mt-3 text-2xl font-black text-primary sm:text-4xl">ما الذي يجعل السكن مناسبًا؟</h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">ليس مجرد أربعة جدران. السكن المناسب يحفظ الأمان والصحة والخصوصية، ويتيح حياة كريمة لكل إنسان.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {criteria.map(({ icon: Icon, title, body }, index) => (
            <article key={title} className="rounded-2xl border border-border bg-card p-5">
              <div className="mb-5 flex items-center justify-between"><Icon className="h-6 w-6 text-secondary" /><span className="text-xs font-bold text-muted-foreground" dir="ltr">0{index + 1}</span></div>
              <h3 className="font-bold text-primary">{title}</h3>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{body}</p>
            </article>
          ))}
          <div className="flex flex-col justify-center rounded-2xl bg-primary p-6 text-primary-foreground">
            <p className="text-xl font-bold leading-relaxed">السكن حق،<br />والكرامة أساس.</p>
            <p className="mt-3 text-sm leading-7 opacity-90">نحو حلول تحفظ الإنسان، لا مجرد مبانٍ تؤويه.</p>
          </div>
        </div>
        <div className="mt-6 rounded-2xl border border-primary/20 bg-card p-6 sm:p-8">
          <h3 className="text-xl font-bold text-primary">المساعدة مجانية بالكامل للأسر المستحقة</h3>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">تبرعات الداعمين تموّل المساعدة السكنية دون أي رسوم أو عمولات على الأسرة، من تقديم الطلب والتقييم إلى تنفيذ المساعدة المعتمدة.</p>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">تقديم الطلب لا يعني قبولًا تلقائيًا؛ تُراجع كل حالة بشريًا وفق شروط البرنامج واحتياج الأسرة.</p>
        </div>
      </div>
    </section>
  );
}