import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowBackLine, ArrowThin, CheckLine, PhoneLine } from "@/components/brand/icons";
import { PublicShell } from "@/components/layout/PublicShell";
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
  const isChest = template.artwork === "chest";
  const isLayers = template.artwork === "layers";
  const isPreview = template.status === "preview";
  const firstPackage = packages[0];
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
              <p className="eyebrow-qira">{isPreview ? "معاينة أولية · قيد التطوير" : `${isLayers ? "قالب قِرى الثالث" : isChest ? "قالب قِرى الثاني" : "قالب قِرى الأول"} · ${template.categoryAr}`}</p>
              <h1 className="mt-4 text-6xl font-semibold text-forest">{template.nameAr}</h1>
              <p className="mt-5 text-base leading-9 text-muted-foreground">{template.description}</p>
              <div className="mt-8 border-y border-border py-6">
                {isPreview ? (
                  <p className="text-base leading-8 text-forest-soft">
                    هذه معاينة أولية لتصميم قيد التطوير، لم يُطلق بعد وليس قالبًا جاهزًا للطلب.
                    قوالب قِرى الجاهزة هي «الوثيقة» و«صندوق الجهاز» و«دفتر الحكاية».
                  </p>
                ) : (
                  <>
                    <p className="text-sm text-muted-foreground">متاح مع كل الباقات، ابتداءً من باقة بداية</p>
                    <p className="mt-2 font-latin text-4xl font-bold text-forest" dir="ltr">{formatIqd(firstPackage.priceIqd)}</p>
                  </>
                )}
              </div>
              <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                {(isDocument
                ? ["متاح مع كل الباقات", "توقيع الضيف بإصبعه", "اسم الضيف مكتوب برابطه الخاص في مميزة وملكية", "متوافق مع شاشات الهاتف"]
                : isChest
                  ? ["متاح مع كل الباقات", "أدراج يفتحها الضيف بيده", "اسم الضيف مكتوب برابطه الخاص في مميزة وملكية", "نص جاهز تستطيعان تعديله من لوحتكما"]
                  : isLayers
                    ? ["متاح مع كل الباقات", "صفحات يقلّبها الضيف بيده", "اسم الضيف مكتوب برابطه الخاص في مميزة وملكية", "نص جاهز تستطيعان تعديله من لوحتكما"]
                  : ["تخصيص أسماء العروسين", "تعديل الموعد والموقع", "مشاركة عبر واتساب", "متوافق مع شاشات الهاتف"]
              ).map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm text-forest-soft"><CheckLine className="h-3.5 w-3.5 text-gold-deep" /> {feature}</li>
                ))}
              </ul>
              <div className="mt-8 border border-gold/30 bg-secondary/40 p-5 text-sm leading-7 text-forest-soft">
                {isDocument
                  ? "«الوثيقة» متاحة مع كل الباقات. مع مميزة وملكية لكل مدعو رابط خاص واسمه مكتوب في الدعوة، ومع الأساسية رابط عام واحد يكتب فيه الضيف اسمه وعدد مرافقيه ثم يوقّع."
                  : isChest
                    ? "«صندوق الجهاز» متاح مع كل الباقات. مع مميزة وملكية لكل مدعو رابط خاص واسمه مكتوب في الدعوة، ومع الأساسية رابط عام واحد يكتب فيه الضيف اسمه وعدد مرافقيه. ونص الدعوة جاهز من قِرى، وتستطيعان تعديله من لوحتكما إن أحببتما — بيتًا كان المكان أو قاعة."
                    : isLayers
                      ? "«دفتر الحكاية» متاح مع كل الباقات. مع مميزة وملكية لكل مدعو رابط خاص واسمه مكتوب في الدعوة، ومع الأساسية رابط عام واحد يكتب فيه الضيف اسمه وعدد مرافقيه. ونص الدعوة جاهز من قِرى، وتستطيعان تعديله من لوحتكما إن أحببتما — بيتًا كان المكان أو قاعة."
                    : "كل القوالب متاحة مع كل الباقات، وتأكيد الحضور وعدد المرافقين معها كلها؛ روابط الضيوف المنفصلة وإدارة الضيوف وQR وألبوم الصور تتوفر ابتداءً من باقة مميزة. وهذا التصميم نفسه ما زال قيد التطوير."}
              </div>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href={`${import.meta.env.BASE_URL}templates/${template.id}/preview/`} className="btn-qira flex-1">معاينة كاملة كما يراها الضيف <ArrowThin className="h-4 w-4" /></a>
                {isPreview
                  ? <Link to="/templates/the-document" className="btn-qira btn-qira-outline flex-1">شاهدا قالبنا الأول «الوثيقة»</Link>
                  : <Link to="/auth" className="btn-qira btn-qira-outline flex-1">المتابعة مع هذا القالب</Link>}
              </div>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">
                <Link to="/pricing" className="link-qira">مقارنة الباقات</Link>
              </p>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">الطلب والنشر غير متاحين حاليًا على هذا الرابط التجريبي.</p>
            </div>
          </div>
        </section>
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
