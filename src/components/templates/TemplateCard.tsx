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
        <div className="pt-6">
          <h3 className="flex items-center gap-3 font-display text-[1.75rem] font-bold leading-tight text-forest">
            {template.nameAr}
            <span className="text-gold-deep transition-transform duration-500 group-hover:-translate-x-1">
              <ArrowThin className="h-5 w-5" />
            </span>
          </h3>
          <p className="mt-2 max-w-[19rem] text-base leading-7 text-muted-foreground">
            {template.shortDescription}
          </p>
        </div>
      </Link>
    </article>
  );
}
