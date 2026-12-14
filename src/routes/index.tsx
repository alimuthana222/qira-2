import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Check, MapPin, MousePointer2, QrCode, Send, Sparkles } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { PhoneInvitation } from "@/components/templates/PhoneInvitation";
import { TemplateCard } from "@/components/templates/TemplateCard";
import { PackageCard } from "@/components/pricing/PackageCard";
import { invitationTemplates } from "@/data/templates";
import { packages } from "@/data/packages";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "قِرى | دعوات زفاف رقمية بكرم من أصالتنا" },
      { name: "description", content: "دعوات زفاف رقمية عراقية أنيقة، قوالب أصلية، روابط ضيوف وRSVP وQR وفق باقتك." },
      { property: "og:title", content: "قِرى | دعوتك.. بكرم من أصالتنا" },
      { property: "og:description", content: "اختاري قالبك، خصّصي تفاصيل مناسبتكما، وشاركا دعوة تليق بالفرح." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const heroTemplate = invitationTemplates[0];
  if (!heroTemplate) return null;

  return (
    <PublicShell>
      <main>
        <section className="relative overflow-hidden">
          <div className="container-qira grid min-h-[calc(100svh-4.75rem)] items-center gap-12 py-14 lg:grid-cols-[1.08fr_0.92fr] lg:py-10">
            <div className="reveal relative z-10 text-center lg:text-right">
              <p className="eyebrow-qira justify-center lg:justify-start">دعوات زفاف رقمية · صُممت في العراق</p>
              <h1 className="mt-6 font-display text-[3.5rem] font-medium leading-[1.12] text-forest sm:text-7xl lg:text-[5.6rem]">
                دعوةٌ تليق<br /><span className="text-gold-deep">بحكايتكما</span>
              </h1>
              <p className="mx-auto mt-6 max-w-xl text-[0.78rem] leading-8 text-muted-foreground lg:mx-0 lg:max-w-md">
                من أصالة التفاصيل إلى سهولة الوصول؛ اختارا دعوتكما، أضيفا لمستكما، وشاركا الفرح مع من تحبّان.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
                <Link to="/templates" className="btn-qira">
                  استكشف القوالب <ArrowLeft className="h-4 w-4" />
                </Link>
                <Link to="/pricing" className="btn-qira btn-qira-outline">شاهد الباقات</Link>
              </div>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-[0.58rem] text-forest-soft lg:justify-start">
                <span className="inline-flex items-center gap-2"><Check className="h-3.5 w-3.5 text-gold-deep" /> جميع القوالب مع كل باقة</span>
                <span className="inline-flex items-center gap-2"><Check className="h-3.5 w-3.5 text-gold-deep" /> معاينة قبل الطلب</span>
                <span className="inline-flex items-center gap-2"><Check className="h-3.5 w-3.5 text-gold-deep" /> تجربة عربية بالكامل</span>
              </div>
            </div>
            <div className="reveal reveal-delay relative mx-auto flex w-full max-w-lg items-center justify-center py-8 lg:py-0">
              <div className="hero-arch qira-pattern absolute inset-x-5 bottom-0 top-0 opacity-95 sm:inset-x-10" />
              <div className="absolute left-0 top-12 hidden h-28 w-28 rounded-full border border-gold/40 sm:block" />
              <PhoneInvitation template={heroTemplate} floating className="relative z-10 max-w-[17rem] sm:max-w-[18.5rem]" />
              <div className="absolute bottom-10 right-0 z-20 hidden border border-gold/30 bg-paper px-4 py-3 shadow-soft sm:block">
                <p className="text-[0.5rem] text-gold-deep">قالب</p>
                <p className="mt-1 font-display text-lg text-forest">ليلة في بغداد</p>
              </div>
            </div>
          </div>
          <p className="absolute bottom-8 left-5 hidden -rotate-90 font-latin text-[0.55rem] tracking-[0.35em] text-gold-deep xl:block">QIRA · WEDDING INVITATIONS</p>
        </section>

        <section className="overflow-hidden border-y border-gold/25 bg-secondary/55 py-4" aria-label="مزايا قِرى">
          <div className="marquee-line flex w-max items-center gap-10 whitespace-nowrap font-display text-xl text-forest sm:text-2xl">
            {["دعوة تُروى", "تفاصيل تُحبّ", "ضيوف يُكرمون", "فرحة تُشارك", "دعوة تُروى", "تفاصيل تُحبّ", "ضيوف يُكرمون", "فرحة تُشارك"].map((text, index) => (
              <span key={`${text}-${index}`} className="flex items-center gap-10"><span>{text}</span><Sparkles className="h-4 w-4 text-gold" /></span>
            ))}
          </div>
        </section>

        <section className="container-qira py-20 sm:py-28">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow-qira">مجموعة قِرى</p>
              <h2 className="mt-4 text-4xl font-semibold leading-tight text-forest sm:text-5xl">لكل حكاية،<br />تفصيلٌ يشبهها</h2>
            </div>
            <div className="max-w-sm">
              <p className="text-[0.7rem] leading-7 text-muted-foreground">أعمال فنية أصلية مستوحاة من العمارة والنخيل والياسمين، مصممة لتظهر بجمال على هاتف كل ضيف.</p>
              <Link to="/templates" className="mt-4 inline-flex items-center gap-2 text-[0.65rem] font-semibold text-forest underline decoration-gold underline-offset-8">عرض المجموعة كاملة <ArrowLeft className="h-3.5 w-3.5" /></Link>
            </div>
          </div>
          <div className="mt-12 grid gap-x-7 gap-y-12 md:grid-cols-3">
            {invitationTemplates.slice(0, 3).map((template) => <TemplateCard key={template.id} template={template} />)}
          </div>
        </section>

        <section className="bg-forest text-ivory">
          <div className="container-qira grid gap-14 py-20 lg:grid-cols-[0.8fr_1.2fr] lg:py-28">
            <div>
              <p className="eyebrow-qira !text-gold-light">من الفكرة إلى الفرح</p>
              <h2 className="mt-5 text-4xl font-semibold leading-snug sm:text-5xl">ثلاث خطوات،<br />ودعوتك جاهزة</h2>
              <p className="mt-5 max-w-sm text-[0.7rem] leading-8 text-ivory/60">تجربة واضحة منذ اختيار القالب، مع تفعيل الدعوة بعد مراجعة الدفع واعتماده.</p>
            </div>
            <ol className="grid gap-px bg-gold/20 sm:grid-cols-3">
              {[
                { icon: MousePointer2, n: "01", title: "اختارا", text: "عاينا القوالب واختارا الباقة التي تناسب مناسبتكما." },
                { icon: MapPin, n: "02", title: "خصّصا", text: "أضيفا الأسماء والموعد والموقع والتفاصيل المتاحة في باقتكما." },
                { icon: Send, n: "03", title: "شاركا", text: "بعد اعتماد الدفع، انشرا الدعوة وشاركاها مع ضيوفكما." },
              ].map((step) => (
                <li key={step.n} className="bg-forest p-6 sm:min-h-64">
                  <div className="flex items-center justify-between"><step.icon className="h-5 w-5 text-gold" strokeWidth={1.4} /><span className="font-latin text-sm text-gold/60">{step.n}</span></div>
                  <h3 className="mt-10 text-3xl text-gold-light">{step.title}</h3>
                  <p className="mt-3 text-[0.65rem] leading-7 text-ivory/60">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="container-qira py-20 sm:py-28">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow-qira justify-center">باقات واضحة، بلا مفاجآت</p>
            <h2 className="mt-4 text-4xl font-semibold text-forest sm:text-5xl">اختارا مقدار التجربة</h2>
            <p className="mt-4 text-[0.7rem] leading-8 text-muted-foreground">كل باقة لمناسبة واحدة، وجميع القوالب متاحة مهما كانت الباقة.</p>
          </div>
          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {packages.map((pkg) => <PackageCard key={pkg.id} pkg={pkg} />)}
          </div>
          <p className="mt-8 text-center text-[0.62rem] text-muted-foreground">تحتاجان روابط وRSVP وQR لكل ضيف؟ هذه المزايا تبدأ من باقة مميزة. <Link to="/pricing" className="text-forest underline decoration-gold underline-offset-4">قارنا التفاصيل</Link></p>
        </section>

        <section className="container-qira pb-20 sm:pb-28">
          <div className="qira-pattern relative overflow-hidden bg-sand px-6 py-14 text-center sm:px-12 sm:py-20">
            <QrCode className="mx-auto h-7 w-7 text-gold-deep" strokeWidth={1.2} />
            <h2 className="mx-auto mt-5 max-w-2xl text-4xl font-semibold leading-snug text-forest sm:text-5xl">أول خطوة نحو دعوة<br />لا تُنسى</h2>
            <p className="mx-auto mt-4 max-w-lg text-[0.7rem] leading-8 text-muted-foreground">شاهدا القوالب على الهاتف، واختارا التفاصيل التي تليق بضيوفكما.</p>
            <Link to="/templates" className="btn-qira mt-8">ابدأا بمعاينة الدعوات <ArrowLeft className="h-4 w-4" /></Link>
          </div>
        </section>
      </main>
    </PublicShell>
  );
}
