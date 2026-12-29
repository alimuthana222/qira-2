import { createFileRoute, Link } from "@tanstack/react-router";
import { PublicShell } from "@/components/layout/PublicShell";
import { PhoneInvitation } from "@/components/templates/PhoneInvitation";
import { TemplateCard } from "@/components/templates/TemplateCard";
import { PackageCard } from "@/components/pricing/PackageCard";
import { ArrowThin } from "@/components/brand/icons";
import { invitationTemplates } from "@/data/templates";
import { packages } from "@/data/packages";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "قِرى | دعوة تليق بحكايتكما" },
      {
        name: "description",
        content: "دعوة زفاف رقمية تصل ضيوفكما برابط واحد، وتُفتح على الهاتف بهدوء ووضوح.",
      },
      { property: "og:title", content: "قِرى | دعوة تليق بحكايتكما" },
      {
        property: "og:description",
        content: "دعوة زفاف رقمية بروح الضيافة العراقية، تصل ضيوفكما برابط واحد.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const heroTemplate = invitationTemplates[0];
  if (!heroTemplate) return null;
  const collection = invitationTemplates.slice(0, 3);

  return (
    <PublicShell>
      <main>
        {/* Hero — one invitation, one sentence, light through shanashil. */}
        <section className="relative overflow-hidden">
          <div className="shanashil-light" aria-hidden="true" />
          <div className="container-qira relative grid items-center gap-10 pb-16 pt-10 sm:pt-14 lg:min-h-[calc(100svh-4.75rem)] lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:py-16">
            <div className="reveal">
              <h1 className="font-display text-[4.25rem] font-normal leading-[1.18] text-forest sm:text-7xl lg:text-[5.6rem]">
                دعوة تليق
                <br />
                بحكايتكما
              </h1>
              <p className="mt-6 max-w-md text-lg leading-[2.05] lg:mt-6 text-muted-foreground">
                تصميم تحريري هادئ، يفتح كشناشيل على ضوء العصر، ويصل ضيوفكما برابط واحد.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-9 gap-y-4 lg:mt-9">
                <Link to="/templates" className="btn-qira">
                  ابدأ دعوتك
                  <ArrowThin />
                </Link>
                <Link
                  to="/templates/$templateId"
                  params={{ templateId: heroTemplate.id }}
                  className="link-qira"
                >
                  شاهد دعوة حية
                </Link>
              </div>
            </div>
            <div className="reveal reveal-delay relative">
              <figure className="relative overflow-hidden rounded-[2rem] border border-border shadow-soft">
                <img
                  src={`${import.meta.env.BASE_URL}images/identity/invitation-still-life.svg?v=3`}
                  alt="تفاصيل دعوة زفاف وورد بغداد تحت ظل شناشيل"
                  className="aspect-[4/5] w-full object-cover sm:aspect-[5/5]"
                />
                <figcaption className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-4 rounded-full bg-forest/90 px-5 py-3 text-ivory backdrop-blur">
                  <span className="font-display text-xl font-bold">{heroTemplate.nameAr}</span>
                  <span className="text-sm text-gold-light">فتح بالختم وضوء متحرك</span>
                </figcaption>
              </figure>
              <div className="pointer-events-none absolute -bottom-10 -start-2 hidden w-40 rotate-[-4deg] lg:block">
                <PhoneInvitation template={heroTemplate} openingCue />
              </div>
            </div>
          </div>
        </section>

        {/* Collection — staggered sheets, each with its own composition. */}
        <section className="container-qira py-20 sm:py-28">
          <div className="flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow-qira">مجموعة قِرى</p>
              <h2 className="mt-5 font-display text-5xl font-bold leading-tight text-forest sm:text-6xl">
                لكل حكاية
                <br />
                دعوة تشبهها
              </h2>
            </div>
            <div className="max-w-sm">
              <p className="text-base leading-8 text-muted-foreground">
                ثلاثة تصاميم رقمية، لكل منها مزاجها الخاص. تفتح على هاتف الضيف كما صُممت، دون أن
                تفقد هدوءها.
              </p>
              <Link to="/templates" className="link-qira mt-5">
                عرض المجموعة كاملة
                <ArrowThin className="h-5 w-5" />
              </Link>
            </div>
          </div>
          <div className="mt-16 grid gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
            {collection.map((template, index) => (
              <TemplateCard
                key={template.id}
                template={template}
                className={index === 1 ? "lg:mt-16" : index === 2 ? "lg:mt-7" : undefined}
              />
            ))}
          </div>
        </section>

        {/* Craft — real window light, words kept plain. */}
        <section className="relative overflow-hidden bg-forest text-ivory">
          <img
            src={`${import.meta.env.BASE_URL}images/identity/baghdad-shanashil.svg?v=3`}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover opacity-40 [filter:saturate(0.55)]"
          />
          <div
            className="absolute inset-0 bg-gradient-to-l from-forest via-forest/85 to-forest/40"
            aria-hidden="true"
          />
          <div className="container-qira relative grid gap-12 py-24 lg:grid-cols-[1fr_1fr] lg:py-32">
            <div>
              <p className="eyebrow-qira !text-gold-light">حكاية قِرى</p>
              <h2 className="mt-5 font-display text-5xl font-bold leading-snug sm:text-6xl">
                ضوء يمرّ
                <br />
                عبر الشناشيل
              </h2>
            </div>
            <div className="max-w-xl text-lg leading-9 text-ivory/85 lg:pt-16">
              <p>
                في بيوت بغداد القديمة، كان ضوء النهار يدخل عبر الشناشيل خطوطًا هادئة، فيصل إلى
                المجلس دون أن يزعج أهله. من هذا الضوء أخذنا بصمتنا: خطوط رفيعة، وفراغ واسع، وكلام
                قليل.
              </p>
              <p className="mt-6">
                تختاران التصميم، وتضيفان الأسماء والموعد والمكان، ثم تصل الدعوة إلى ضيوفكما برابط
                واحد. وحين يؤكد الضيف حضوره، يصلكما جوابه دون متابعة متعبة.
              </p>
            </div>
          </div>
        </section>

        {/* System — invitation, RSVP and guest care as one suite. */}
        <section className="container-qira py-20 sm:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-[1fr_0.9fr]">
            <div>
              <p className="eyebrow-qira">منظومة قِرى</p>
              <h2 className="mt-5 font-display text-5xl font-bold leading-tight text-forest sm:text-6xl">
                مو بطاقة فقط،
                <br />
                منظومة دعوة كاملة
              </h2>
              <p className="mt-6 max-w-xl text-lg leading-9 text-muted-foreground">
                دعوة تفتح بالختم، عدّاد للموعد، تأكيد حضور ومرافقون، خريطة وتقويم، وروابط خاصة
                تساعدكما على متابعة الضيوف بهدوء.
              </p>
              <div className="mt-10 grid gap-5 sm:grid-cols-2">
                {[
                  ["فتح بالختم", "باب شناشيل يفتح بالضوء"],
                  ["تأكيد الحضور", "مرافقون ووجبات ورسائل"],
                  ["خريطة وتقويم", "لمسة واحدة للضيف"],
                  ["إدارة الضيوف", "روابط خاصة ورمز دخول"],
                ].map(([title, text]) => (
                  <div key={title} className="rounded-3xl border border-border bg-paper p-6">
                    <h3 className="font-display text-2xl font-bold text-forest">{title}</h3>
                    <p className="mt-2 text-base leading-7 text-muted-foreground">{text}</p>
                  </div>
                ))}
              </div>
            </div>
            <figure className="overflow-hidden rounded-[2rem] border border-border shadow-soft">
              <img
                src={`${import.meta.env.BASE_URL}images/identity/shanashil-shadow.svg?v=3`}
                alt="شناشيل بغدادية يمر عبرها ضوء العصر"
                className="aspect-[4/5] w-full object-cover"
              />
            </figure>
          </div>
        </section>

        {/* Packages — an editorial list, prices as they are. */}
        <section className="container-qira py-20 sm:py-28">
          <div className="flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow-qira">الباقات</p>
              <h2 className="mt-5 font-display text-5xl font-bold leading-tight text-forest sm:text-6xl">
                بقدر ما تحتاجه
                <br />
                مناسبتكما
              </h2>
            </div>
            <p className="max-w-sm text-base leading-8 text-muted-foreground">
              كل باقة لمناسبة واحدة، وجميع تصاميم المجموعة متاحة مهما كانت الباقة. روابط الضيوف
              وتأكيد الحضور يبدآن من باقة مميزة.
            </p>
          </div>
          <div className="mt-16 grid gap-x-12 gap-y-14 lg:grid-cols-3">
            {packages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
          <p className="mt-12 text-base text-muted-foreground">
            تريدان مقارنة هادئة بين الباقات؟{" "}
            <Link to="/pricing" className="link-qira">
              قارنا التفاصيل
            </Link>
          </p>
        </section>

        {/* Closing — one line, one door. */}
        <section className="relative overflow-hidden border-t border-border">
          <div className="shanashil-light" aria-hidden="true" />
          <div className="container-qira relative py-24 text-center sm:py-32">
            <h2 className="mx-auto max-w-2xl font-display text-5xl font-bold leading-snug text-forest sm:text-6xl">
              أول خطوة نحو
              <br />
              دعوة لا تُنسى
            </h2>
            <p className="mx-auto mt-6 max-w-md text-lg leading-9 text-muted-foreground">
              شاهدا الدعوات كما سيراها ضيوفكما، واختارا ما يشبهكما.
            </p>
            <Link to="/templates" className="btn-qira mt-10">
              اكتشف الدعوات
              <ArrowThin />
            </Link>
          </div>
        </section>
      </main>
    </PublicShell>
  );
}
