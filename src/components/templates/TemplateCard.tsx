import { Link } from "@tanstack/react-router";
import type { InvitationTemplate } from "@/data/templates";
import { cn } from "@/lib/utils";
import { ArrowThin } from "@/components/brand/icons";
import { PhoneInvitation } from "./PhoneInvitation";

export function TemplateCard({
  template,
  className,
}: {
  template: InvitationTemplate;
  className?: string;
}) {
  return (
    <article className={cn("template-card group", className)}>
      <Link
        to="/templates/$templateId"
        params={{ templateId: template.id }}
        className="block"
        aria-label={`معاينة ${template.nameAr}`}
      >
        <PhoneInvitation template={template} className="max-w-none" />
      </Link>
        <div className="pt-6">
          <span className={template.status === "signature"
            ? "mb-3 inline-block border border-gold/50 bg-paper px-3 py-1 text-sm text-gold-deep"
            : "mb-3 inline-block border border-border px-3 py-1 text-sm text-muted-foreground"}>
            {template.status === "signature"
              ? template.id === "the-story-book"
                ? "قالب قِرى الثالث"
                : template.id === "the-chest"
                  ? "قالب قِرى الثاني"
                  : "قالب قِرى الأول"
              : "معاينة أولية · قيد التطوير"}
          </span>
          <h3 className="flex items-center gap-3 font-display text-[1.75rem] font-bold leading-tight text-forest">
            {template.nameAr}
            <span className="text-gold-deep transition-transform duration-500 group-hover:-translate-x-1">
              <ArrowThin className="h-5 w-5" />
            </span>
          </h3>
          <p className="mt-2 max-w-[19rem] text-base leading-7 text-muted-foreground">
            {template.shortDescription}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {/* Full-page navigation into preview: SPA entry left the
                document interaction dead on real devices; a direct load
                (as guests get) always initializes it. */}
            <a
              href={`${import.meta.env.BASE_URL}templates/${template.id}/preview/`}
              className="btn-qira px-5 py-2.5 text-sm"
              aria-label={`معاينة كاملة لقالب ${template.nameAr}`}
            >
              معاينة
            </a>
            <Link
              to="/templates/$templateId"
              params={{ templateId: template.id }}
              className="link-qira text-sm"
            >
              تفاصيل القالب
            </Link>
          </div>
        </div>
    </article>
  );
}
