import { ArrowUpLeft } from "lucide-react";
import { Link } from "@tanstack/react-router";
import type { InvitationTemplate } from "@/data/templates";
import { PhoneInvitation } from "./PhoneInvitation";

export function TemplateCard({ template }: { template: InvitationTemplate }) {
  return (
    <article className="template-card group">
      <Link
        to="/templates/$templateId"
        params={{ templateId: template.id }}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-8"
        aria-label={`معاينة قالب ${template.nameAr}`}
      >
        <div className="relative flex min-h-[28rem] items-end justify-center overflow-hidden border border-border/70 bg-secondary/45 px-8 pb-0 pt-10 sm:min-h-[31rem]">
          <span className="absolute right-5 top-4 font-latin text-sm tracking-[0.18em] text-gold-deep">{template.number}</span>
          <span className="absolute left-5 top-5 h-2 w-2 rotate-45 border border-gold" />
          <PhoneInvitation template={template} className="max-w-[13.5rem] translate-y-8" />
        </div>
        <div className="flex items-start justify-between gap-4 border-b border-border py-5">
          <div>
            <p className="text-[0.62rem] text-gold-deep">{template.categoryAr}</p>
            <h3 className="mt-1 text-2xl font-semibold text-forest">{template.nameAr}</h3>
            <p className="mt-2 text-[0.68rem] leading-6 text-muted-foreground">{template.shortDescription}</p>
          </div>
          <span className="mt-5 flex h-9 w-9 shrink-0 items-center justify-center border border-border text-forest transition-colors group-hover:border-forest group-hover:bg-forest group-hover:text-ivory">
            <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
      </Link>
    </article>
  );
}
