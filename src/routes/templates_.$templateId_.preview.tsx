import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowBackLine } from "@/components/brand/icons";
import { ChestInvitation } from "@/components/templates/ChestInvitation";
import { DocumentInvitation } from "@/components/templates/DocumentInvitation";
import { LayersInvitation } from "@/components/templates/LayersInvitation";
import { PhoneInvitation } from "@/components/templates/PhoneInvitation";
import { getTemplate } from "@/data/templates";

/*
 * Full template preview: the invitation exactly as the guest sees it,
 * standalone full-screen (no site chrome), reached from the «معاينة»
 * button on the listing card and the template detail page.
 * Every template is available with every package; the package toggle only
 * changes the guest experience: Starter = shared link (guest writes name
 * + companions), Premium/Royal = private link (name pre-written).
 */

type PreviewSearch = { package?: "starter" | "premium" };

export const Route = createFileRoute("/templates_/$templateId_/preview")({
  validateSearch: (search: Record<string, unknown>): PreviewSearch => ({
    package: search.package === "starter" ? "starter" : "premium",
  }),
  loader: ({ params }) => {
    const template = getTemplate(params.templateId);
    if (!template) throw notFound();
    return template;
  },
  head: ({ loaderData }) => ({
    // Early interactivity script lives in the root shell head, before
    // stylesheets (see document-early.ts / __root.tsx).
    meta: [
      { title: `معاينة ${loaderData?.nameAr ?? "قالب"} | قِرى` },
      {
        name: "description",
        content: "معاينة كاملة للقالب كما يراها الضيف.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  notFoundComponent: () => (
    <main className="container-qira py-24 text-center">
      <h1 className="text-4xl text-forest">هذا القالب غير موجود</h1>
      <Link to="/templates" className="btn-qira mt-8">
        العودة إلى القوالب
      </Link>
    </main>
  ),
  component: TemplateFullPreview,
});

function TemplateFullPreview() {
  const template = Route.useLoaderData();
  const { package: pkg } = Route.useSearch();
  const isDocument = template.artwork === "document";
  const isChest = template.artwork === "chest";
  const isLayers = template.artwork === "layers";
  const isSignature = template.status === "signature";
  const shared = pkg === "starter";

  return (
    <main className="min-h-screen bg-forest">
      <header className="sticky top-0 z-40 border-b border-ivory/10 bg-forest/95 backdrop-blur">
        <div className="container-qira flex flex-wrap items-center justify-between gap-2 py-2">
          <Link
            to="/templates/$templateId"
            params={{ templateId: template.id }}
            className="inline-flex items-center gap-2 text-[13px] text-ivory/85 hover:text-ivory"
          >
            <ArrowBackLine className="h-3.5 w-3.5" />
            عودة إلى «{template.nameAr}»
          </Link>
          <p className="text-[13px] text-ivory/70">
            معاينة كاملة كما يراها الضيف · نموذج تجريبي
          </p>
          {isSignature && (
            <div
              className="flex overflow-hidden rounded-full border border-ivory/25 text-[13px]"
              role="group"
              aria-label="تجربة المعاينة حسب الباقة"
            >
              <a
                href={`${import.meta.env.BASE_URL}templates/${template.id}/preview/?package=starter`}
                aria-current={shared || undefined}
                className={
                  shared
                    ? "bg-ivory px-3 py-1.5 font-semibold text-forest"
                    : "px-3 py-1.5 text-ivory/85 hover:text-ivory"
                }
              >
                الأساسية · رابط عام
              </a>
              <a
                href={`${import.meta.env.BASE_URL}templates/${template.id}/preview/?package=premium`}
                aria-current={!shared || undefined}
                className={
                  !shared
                    ? "bg-ivory px-3 py-1.5 font-semibold text-forest"
                    : "px-3 py-1.5 text-ivory/85 hover:text-ivory"
                }
              >
                مميزة وملكية · رابط خاص
              </a>
            </div>
          )}
        </div>
      </header>

      {isDocument ? (
        <DocumentInvitation key={pkg} mode={shared ? "shared" : "private"} />
      ) : isChest ? (
        <ChestInvitation key={pkg} mode={shared ? "shared" : "private"} />
      ) : isLayers ? (
        <LayersInvitation key={pkg} mode={shared ? "shared" : "private"} />
      ) : (
        <section className="container-qira py-12 text-center sm:py-16">
          <p className="eyebrow-qira justify-center !text-gold-light">
            معاينة أولية · قيد التطوير
          </p>
          <h1 className="mt-3 font-display text-5xl font-bold text-ivory">
            {template.nameAr}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-8 text-ivory/75">
            {template.description}
          </p>
          <div className="mt-10">
            <PhoneInvitation template={template} className="max-w-[22rem]" />
          </div>
          <p className="mx-auto mt-10 max-w-xl text-base leading-8 text-ivory/75">
            {template.names[0]} و{template.names[1]} · {template.dateAr} ·{" "}
            {template.venueAr}
          </p>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-ivory/60">
            هذا التصميم قيد التطوير ولم يُطلق بعد. وحين يُطلق سيكون متاحًا مع
            كل الباقات، مثل قوالبنا «الوثيقة» و«صندوق الجهاز» و«دفتر الحكاية».
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href={`${import.meta.env.BASE_URL}templates/the-document/preview/`} className="btn-qira">
              عاينا «الوثيقة» كاملة
            </a>
            <a href={`${import.meta.env.BASE_URL}templates/the-chest/preview/`} className="btn-qira">
              عاينا «صندوق الجهاز» كاملًا
            </a>
            <a href={`${import.meta.env.BASE_URL}templates/the-story-book/preview/`} className="btn-qira">
              عاينا «دفتر الحكاية» كاملًا
            </a>
          </div>
        </section>
      )}
    </main>
  );
}
