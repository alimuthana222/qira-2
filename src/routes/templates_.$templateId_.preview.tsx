import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowBackLine } from "@/components/brand/icons";
import { DocumentInvitation } from "@/components/templates/DocumentInvitation";
import { DOCUMENT_EARLY_SCRIPT } from "@/components/templates/document-early";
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
    // Inline, bundle-independent: ink + guest controls work on first
    // open, before hydration (see document-early.ts).
    scripts: [{ children: DOCUMENT_EARLY_SCRIPT }],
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
  const shared = pkg === "starter";

  return (
    <main className="min-h-screen bg-forest">
      <header className="sticky top-0 z-40 border-b border-ivory/10 bg-forest/95 backdrop-blur">
        <div className="container-qira flex flex-wrap items-center justify-between gap-3 py-3">
          <Link
            to="/templates/$templateId"
            params={{ templateId: template.id }}
            className="inline-flex items-center gap-2 text-sm text-ivory/85 hover:text-ivory"
          >
            <ArrowBackLine className="h-3.5 w-3.5" />
            عودة إلى «{template.nameAr}»
          </Link>
          <p className="text-sm text-ivory/70">
            معاينة كاملة كما يراها الضيف · نموذج تجريبي
          </p>
          {isDocument && (
            <div
              className="flex overflow-hidden rounded-full border border-ivory/25 text-sm"
              role="group"
              aria-label="تجربة المعاينة حسب الباقة"
            >
              <Link
                to="/templates/$templateId/preview"
                params={{ templateId: template.id }}
                search={{ package: "starter" }}
                aria-current={shared || undefined}
                className={
                  shared
                    ? "bg-ivory px-4 py-2 font-semibold text-forest"
                    : "px-4 py-2 text-ivory/85 hover:text-ivory"
                }
              >
                الأساسية · رابط عام
              </Link>
              <Link
                to="/templates/$templateId/preview"
                params={{ templateId: template.id }}
                search={{ package: "premium" }}
                aria-current={!shared || undefined}
                className={
                  !shared
                    ? "bg-ivory px-4 py-2 font-semibold text-forest"
                    : "px-4 py-2 text-ivory/85 hover:text-ivory"
                }
              >
                مميزة وملكية · رابط خاص
              </Link>
            </div>
          )}
        </div>
      </header>

      {isDocument ? (
        <DocumentInvitation key={pkg} mode={shared ? "shared" : "private"} />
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
            كل الباقات، مثل قالبنا الأول «الوثيقة».
          </p>
          <Link to="/templates/the-document/preview" className="btn-qira mt-8">
            عاينا «الوثيقة» كاملة
          </Link>
        </section>
      )}
    </main>
  );
}
