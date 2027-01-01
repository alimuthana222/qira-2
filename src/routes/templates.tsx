import { z } from "zod";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowThin, PhoneLine } from "@/components/brand/icons";
import { PublicShell } from "@/components/layout/PublicShell";
import { TemplateCard } from "@/components/templates/TemplateCard";
import { invitationTemplates, templateCategories } from "@/data/templates";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/templates")({
  validateSearch: z.object({ category: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "قوالب دعوات الزفاف | قِرى" },
      { name: "description", content: "«الوثيقة» و«صندوق الجهاز» و«دفتر الحكاية» قوالب قِرى الجاهزة ومتاحة مع كل الباقات، وبجانبها معاينات أولية لتصاميم قيد التطوير." },
      { property: "og:title", content: "قوالب الدعوات | قِرى" },
      { property: "og:description", content: "«الوثيقة» و«صندوق الجهاز» و«دفتر الحكاية» قوالب قِرى الجاهزة، ومعاينات أولية لتصاميم قادمة قيد التطوير." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TemplatesPage,
});

function TemplatesPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const category = templateCategories.some((item) => item.id === search.category) ? search.category : "all";
  const visibleTemplates = category === "all" ? invitationTemplates : invitationTemplates.filter((template) => template.category === category);

  return (
    <PublicShell>
      <main>
        <section className="border-b border-border bg-secondary/35">
          <div className="container-qira py-14 text-center sm:py-20">
            <p className="eyebrow-qira justify-center">قوالب قِرى</p>
            <h1 className="mt-4 text-5xl font-semibold text-forest sm:text-6xl">تصميمٌ يشبه فرحكما</h1>
            <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-muted-foreground">«الوثيقة» و«صندوق الجهاز» و«دفتر الحكاية» قوالب قِرى الجاهزة، تجربة كاملة كما يراها ضيفكما. وبقية التصاميم هنا معاينات أولية قيد التطوير، لم تُطلق بعد.</p>
            <div className="mt-6 inline-flex items-center gap-2 border border-gold/35 bg-paper px-4 py-2 text-sm text-forest-soft">
              <PhoneLine className="h-3.5 w-3.5 text-gold-deep" /> كل القوالب متاحة مع كل الباقات، والمعاينات الأولية قيد التطوير
            </div>
          </div>
        </section>
        <section className="container-qira py-10 sm:py-14">
          <div className="flex gap-2 overflow-x-auto pb-4" role="group" aria-label="تصفية القوالب حسب النمط">
            {templateCategories.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={category === item.id}
                onClick={() => navigate({ search: { category: item.id === "all" ? undefined : item.id }, resetScroll: false })}
                className={cn("min-h-11 shrink-0 border px-5 text-base transition-colors", category === item.id ? "border-forest bg-forest text-ivory" : "border-border bg-transparent text-muted-foreground hover:border-gold hover:text-forest")}
              >
                {item.nameAr}
              </button>
            ))}
          </div>
          <div className="mt-7 flex items-center justify-between border-b border-border pb-4 text-sm text-muted-foreground">
            <span>{category === "all" ? "قوالبنا الجاهزة، ثم معاينات قيد التطوير" : `${visibleTemplates.length} معروض`}</span>
            <span>معاينة واقعية على الهاتف</span>
          </div>
          <div className="mt-10 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {visibleTemplates.map((template) => <TemplateCard key={template.id} template={template} />)}
          </div>
        </section>
        <section className="container-qira pb-20">
          <div className="flex flex-col items-center justify-between gap-6 border border-gold/30 bg-sand p-8 text-center sm:flex-row sm:text-right">
            <div>
              <h2 className="text-3xl font-semibold text-forest">وجدتما ما يناسبكما؟</h2>
              <p className="mt-2 text-base leading-7 text-muted-foreground">قارنا الباقات واختارا مزايا الضيوف التي تحتاجانها.</p>
            </div>
            <Link to="/pricing" className="btn-qira shrink-0">عرض الباقات <ArrowThin className="h-4 w-4" /></Link>
          </div>
        </section>
      </main>
    </PublicShell>
  );
}
