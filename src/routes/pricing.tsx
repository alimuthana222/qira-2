import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowThin, CalendarLine, CheckLine, ClockLine, ImagesLine, MinusLine, PlusLine, UsersLine } from "@/components/brand/icons";
import { PublicShell } from "@/components/layout/PublicShell";
import { PackageCard } from "@/components/pricing/PackageCard";
import { ADDITIONAL_INVITATIONS_BLOCK_PRICE_IQD, ADDITIONAL_INVITATIONS_BLOCK_SIZE, CUSTOM_DESIGN_PRICE_IQD, VALIDITY_EXTENSION_PRICE_IQD, formatIqd, packages } from "@/data/packages";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "الباقات والأسعار | قِرى" },
      { name: "description", content: "بداية 15,000 IQD، مميزة 25,000 IQD مع 300 دعوة، ملكية 40,000 IQD مع 500 دعوة. أسعار واضحة لمناسبة واحدة." },
      { property: "og:title", content: "باقات وأسعار دعوات الزفاف | قِرى" },
      { property: "og:description", content: "اختار باقتك ببوضوح؛ كل باقة لمناسبة واحدة، وكل القوالب متاحة مع كل الباقات." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PricingPage,
});

const comparisonRows = [
  { label: "كل القوالب، ومنها «الوثيقة» و«صندوق الجهاز» و«دفتر الحكاية»", values: [true, true, true] },
  { label: "رابط دعوة عام ومشاركة واتساب", values: [true, true, true] },
  { label: "خريطة موقع المناسبة", values: [true, true, true] },
  { label: "دعوات الضيوف المشمولة", values: ["—", "300", "500"] },
  { label: "رابط مستقل لكل ضيف", values: [false, true, true] },
  { label: "تأكيد الحضور RSVP", values: [true, true, true] },
  { label: "إدارة المرافقين", values: [true, true, true] },
  { label: "QR مستقل وتسجيل الحضور", values: [false, true, true] },
  { label: "ألبوم صور العروسين", values: [false, true, true] },
  { label: "شاشة افتتاح متحركة", values: [false, false, true] },
  { label: "مجموعات الضيوف", values: [false, false, true] },
  { label: "التحليلات المتقدمة", values: [false, false, true] },
  { label: "تصدير Excel وPDF", values: [false, false, true] },
  { label: "دعم ذو أولوية", values: [false, false, true] },
] as const;

function ComparisonValue({ value }: { value: boolean | string }) {
  if (value === true) return <><CheckLine className="mx-auto h-4 w-4 text-gold-deep" /><span className="sr-only">مشمولة</span></>;
  if (value === false) return <><MinusLine className="mx-auto h-4 w-4 text-muted-foreground/50" /><span className="sr-only">غير مشمولة</span></>;
  return <span className="font-latin text-lg font-bold text-forest">{value}</span>;
}

function PricingPage() {
  return (
    <PublicShell>
      <main className="overflow-x-clip">
        <section className="qira-pattern border-b border-border bg-secondary/35">
          <div className="container-qira py-16 text-center sm:py-20">
            <p className="eyebrow-qira justify-center">أسعار واضحة، كرم بلا حدود</p>
            <h1 className="mt-4 text-5xl font-semibold text-forest sm:text-6xl">باقة لكل حجم فرح</h1>
            <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-muted-foreground">كل باقة صالحة لمناسبة واحدة فقط، وتنتهي صلاحية الدعوة بعد 72 ساعة من وقت بدء المناسبة.</p>
          </div>
        </section>

        <section className="container-qira py-16 sm:py-20">
          <div className="grid gap-6 lg:grid-cols-3">{packages.map((pkg) => <PackageCard key={pkg.id} pkg={pkg} />)}</div>
          <p className="mt-6 text-center text-sm leading-6 text-muted-foreground">إنشاء الحساب والطلب غير متاحين حاليًا على هذا الرابط التجريبي؛ لن يُطلب منك أي تحويل الآن.</p>
        </section>

        <section className="bg-forest py-16 text-ivory sm:py-20">
          <div className="container-qira">
            <div className="max-w-xl"><p className="eyebrow-qira !text-gold-light">إضافات حسب حاجتكما</p><h2 className="mt-4 text-4xl font-semibold">تفاصيل أكثر، باختياركما</h2></div>
            <div className="mt-10 grid gap-px bg-gold/20 md:grid-cols-3">
              {[
                { icon: UsersLine, title: `${ADDITIONAL_INVITATIONS_BLOCK_SIZE} دعوة إضافية`, price: ADDITIONAL_INVITATIONS_BLOCK_PRICE_IQD, text: "يمكن شراء أكثر من وحدة إضافية، متاح مع مميزة وملكية." },
                { icon: CalendarLine, title: "تمديد الصلاحية 7 أيام", price: VALIDITY_EXTENSION_PRICE_IQD, text: "تمديد واحد يضيف 168 ساعة إلى تاريخ الانتهاء الأصلي." },
                { icon: ImagesLine, title: "تصميم دعوة خاص", price: CUSTOM_DESIGN_PRICE_IQD, text: "خدمة مستقلة اختيارية مع أي باقة، بطلب تصميم مخصص." },
              ].map((addon) => (
                <article key={addon.title} className="bg-forest p-7">
                  <addon.icon className="h-6 w-6 text-gold" />
                  <h3 className="mt-6 text-2xl text-gold-light">{addon.title}</h3>
                  <p className="mt-3 font-latin text-3xl font-bold" dir="ltr">{formatIqd(addon.price)}</p>
                  <p className="mt-4 text-sm leading-7 text-ivory/55">{addon.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="container-qira py-16 sm:py-24">
          <div className="mx-auto max-w-2xl text-center"><p className="eyebrow-qira justify-center">قارنا بعناية</p><h2 className="mt-4 text-4xl font-semibold text-forest sm:text-5xl">ما الذي تشمله باقتك؟</h2></div>
          <div dir="ltr" className="mt-10 max-w-full overflow-x-auto border border-border bg-paper">
            <table dir="rtl" className="w-full min-w-[38rem] border-collapse text-center">
              <thead>
                <tr className="border-b border-border bg-secondary/45">
                  <th scope="col" className="p-5 text-right text-base font-medium text-muted-foreground">الميزة</th>
                  {packages.map((pkg) => <th scope="col" key={pkg.id} className="p-5"><span className="block font-display text-2xl text-forest">{pkg.nameAr}</span><span className="mt-1 block font-latin text-xs text-gold-deep" dir="ltr">{formatIqd(pkg.priceIqd)}</span></th>)}
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row) => (
                  <tr key={row.label} className="border-b border-border/70 last:border-0">
                    <th scope="row" className="p-4 text-right text-sm font-normal leading-6 text-forest-soft">{row.label}</th>
                    {row.values.map((value, index) => <td key={packages[index]?.id ?? index} className="p-4"><ComparisonValue value={value} /></td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="border-y border-border bg-secondary/30 py-16">
          <div className="container-qira grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div><p className="eyebrow-qira">الوقت جزء من الاتفاق</p><h2 className="mt-4 text-4xl font-semibold leading-snug text-forest">مواعيد واضحة<br />منذ البداية</h2></div>
            <div className="grid gap-5 sm:grid-cols-3">
              {[
                { icon: ClockLine, title: "قبل المناسبة بساعة", text: "يُغلق تعديل التفاصيل والضيوف في وقت البدء نفسه ناقص ساعة واحدة، ولا يُعاد فتحه من الواجهة المعتادة." },
                { icon: CalendarLine, title: "بعد المناسبة بـ72 ساعة", text: "تبقى الدعوة متاحة حتى وقت بدء المناسبة مضافاً إليه 72 ساعة بدقة، ثم تنتهي صلاحيتها تلقائياً." },
                { icon: PlusLine, title: "168 ساعة إضافية", text: "عند شراء التمديد الوحيد، تضاف 168 ساعة إلى الانتهاء الأصلي، بغض النظر عن وقت شراء التمديد." },
              ].map((rule) => (
                <article key={rule.title} className="border-r border-gold pr-5"><rule.icon className="h-5 w-5 text-gold-deep" /><h3 className="mt-5 font-display text-2xl text-forest">{rule.title}</h3><p className="mt-3 text-base leading-7 text-muted-foreground">{rule.text}</p></article>
              ))}
            </div>
          </div>
        </section>

        <section className="container-qira py-16 text-center sm:py-20">
          <h2 className="text-4xl font-semibold text-forest">جاهزان لاختيار التصميم؟</h2>
          <p className="mt-3 text-base text-muted-foreground">عاينا قوالبنا «الوثيقة» و«صندوق الجهاز» و«دفتر الحكاية» والمعاينات القادمة، ثم عودا لاختيار الباقة الأنسب.</p>
          <Link to="/templates" className="btn-qira mt-7">استكشاف القوالب <ArrowThin className="h-4 w-4" /></Link>
        </section>
      </main>
    </PublicShell>
  );
}
