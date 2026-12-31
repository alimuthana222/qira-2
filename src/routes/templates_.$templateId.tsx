import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowBackLine, ArrowThin, CheckLine, PhoneLine } from "@/components/brand/icons";
import { PublicShell } from "@/components/layout/PublicShell";
import { DocumentInvitation } from "@/components/templates/DocumentInvitation";
import { PhoneInvitation } from "@/components/templates/PhoneInvitation";
import { TemplateCard } from "@/components/templates/TemplateCard";
import { getTemplate, invitationTemplates } from "@/data/templates";
import { formatIqd, packages } from "@/data/packages";

export const Route = createFileRoute("/templates_/$templateId")({
  loader: ({ params }) => {
    const template = getTemplate(params.templateId);
    if (!template) throw notFound();
    return template;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.nameAr ?? "معاينة قالب"} | قِرى` },
      { name: "description", content: loaderData?.description ?? "معاينة قالب دعوة زفاف رقمية من قِرى." },
      { property: "og:title", content: `${loaderData?.nameAr ?? "قالب دعوة"} | قِرى` },
      { property: "og:description", content: loaderData?.shortDescription ?? "عاين دعوتك على الهاتف مع قِرى." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  notFoundComponent: () => (
    <PublicShell><main className="container-qira py-24 text-center"><h1 className="text-4xl text-forest">هذا القالب غير موجود</h1><Link to="/templates" className="btn-qira mt-8">العودة إلى القوالب</Link></main></PublicShell>
  ),
  errorComponent: () => (
    <PublicShell><main className="container-qira py-24 text-center"><h1 className="text-4xl text-forest">لم نتمكن من عرض القالب</h1><Link to="/templates" className="btn-qira mt-8">العودة إلى القوالب</Link></main></PublicShell>
  ),
  component: TemplatePreviewPage,
});

function TemplatePreviewPage() {
  const template = Route.useLoaderData();
  const related = invitationTemplates.filter((item) => item.id !== template.id).slice(0, 3); // document is first in data, so previews surface it first
  const isDocument = template.artwork === "document";
  const isPreview = template.status === "preview";
  const firstPackage = packages.find(
    (pkg) => !template.availableIn || template.availableIn.includes(pkg.id),
  );
  if (!firstPackage) return null;

  return (
    <PublicShell>
      <main>
        <section className="container-qira py-10 sm:py-16">
          <Link to="/templates" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-forest"><ArrowBackLine className="h-3.5 w-3.5" /> العودة إلى القوالب والمعاينات</Link>
          <div className="mt-8 grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="qira-pattern relative flex min-h-[42rem] items-center justify-center overflow-hidden bg-sand px-6 py-12 sm:min-h-[48rem]">
              <span className="absolute right-6 top-6 font-latin text-sm tracking-[0.2em] text-gold-deep">{template.number}</span>
              <div className="absolute left-6 top-6 inline-flex items-center gap-2 border border-gold/35 bg-paper px-3 py-2 text-sm text-forest"><PhoneLine className="h-3 w-3" /> معاينة هاتف</div>
              <PhoneInvitation template={template} className="max-w-[18rem] sm:max-w-[20rem]" />
            </div>
            <div>
              <p className="eyebrow-qira">{isPreview ? "معاينة أولية · قيد التطوير" : `قالب قِرى الأول · ${template.categoryAr}`}</p>
              <h1 className="mt-4 text-6xl font-semibold text-forest">{template.nameAr}</h1>
              <p className="mt-5 text-base leading-9 text-muted-foreground">{template.description}</p>
              <div className="mt-8 border-y border-border py-6">
                {isPreview ? (
                  <p className="text-base leading-8 text-forest-soft">
                    هذه معاينة أولية لتصميم قيد التطوير، لم يُطلق بعد وليس قالبًا جاهزًا للطلب.
                    قالب قِرى الأول الجاهز هو «الوثيقة».
                  </p>
                ) : (
                  <>
                    <p className="text-sm text-muted-foreground">متاح مع باقتي مميزة وملكية، ابتداءً من</p>
                    <p className="mt-2 font-latin text-4xl font-bold text-forest" dir="ltr">{formatIqd(firstPackage.priceIqd)}</p>
                  </>
                )}
              </div>
              <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                {(isDocument
                ? ["اسم كل ضيف مكتوب في وثيقته", "توقيع الضيف بإصبعه", "رابط خاص لكل مدعو", "متوافق مع شاشات الهاتف"]
                : ["تخصيص أسماء العروسين", "تعديل الموعد والموقع", "مشاركة عبر واتساب", "متوافق مع شاشات الهاتف"]
              ).map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm text-forest-soft"><CheckLine className="h-3.5 w-3.5 text-gold-deep" /> {feature}</li>
                ))}
              </ul>
              <div className="mt-8 border border-gold/30 bg-secondary/40 p-5 text-sm leading-7 text-forest-soft">
                {isDocument
                  ? "«الوثيقة» تعتمد رابطًا خاصًا لكل مدعو واسمه مكتوبًا في الدعوة، لذا تتوفر مع باقتي مميزة وملكية. الباقة الأساسية رابط عام واحد، ويكتب الضيف اسمه وعدد مرافقيه عند تأكيد حضوره."
                  : "تأكيد الحضور وعدد المرافقين متاحان مع كل باقة؛ روابط الضيوف المنفصلة وإدارة الضيوف وQR وألبوم الصور تتوفر ابتداءً من باقة مميزة. وهذا التصميم نفسه ما زال قيد التطوير."}
              </div>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                {isPreview
                  ? <Link to="/templates/the-document" className="btn-qira flex-1">شاهدا قالبنا الأول «الوثيقة» <ArrowThin className="h-4 w-4" /></Link>
                  : <Link to="/auth" className="btn-qira flex-1">المتابعة مع هذا القالب <ArrowThin className="h-4 w-4" /></Link>}
                <Link to="/pricing" className="btn-qira btn-qira-outline flex-1">مقارنة الباقات</Link>
              </div>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">الطلب والنشر غير متاحين حاليًا على هذا الرابط التجريبي.</p>
            </div>
          </div>
        </section>
        {isDocument && (
          <section className="border-t border-border">
            <div className="container-qira py-12 text-center sm:py-16">
              <p className="eyebrow-qira justify-center">تجربة كاملة</p>
              <h2 className="mt-3 text-4xl font-semibold text-forest">جرّبا «الوثيقة» كما يراها ضيفكما</h2>
              <p className="mx-auto mt-4 max-w-xl text-base leading-8 text-muted-foreground">
                مرّرا لتُكتب البنود بالحبر، ووقّعا في البند الأخير. هذا نموذج تجريبي ببيانات وهمية، ولا يُحفظ شيء فيه بعد.
              </p>
            </div>
            <DocumentInvitation />
          </section>
        )}
        <section className="border-t border-border bg-secondary/25 py-16">
          <div className="container-qira">
            <div className="flex items-end justify-between gap-4">
              <div><p className="eyebrow-qira">من المعاينات</p><h2 className="mt-3 text-4xl font-semibold text-forest">قد يعجبكما أيضاً</h2></div>
              <Link to="/templates" className="hidden items-center gap-2 text-sm text-forest sm:inline-flex">القالب والمعاينات <ArrowThin className="h-3.5 w-3.5" /></Link>
            </div>
            <div className="mt-10 grid gap-x-7 gap-y-12 md:grid-cols-3">{related.map((item) => <TemplateCard key={item.id} template={item} />)}</div>
          </div>
        </section>
      </main>
    </PublicShell>
  );
}
