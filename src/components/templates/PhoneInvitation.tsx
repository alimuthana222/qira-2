import type { InvitationTemplate } from "@/data/templates";
import { cn } from "@/lib/utils";
import { InvitationArtwork } from "./InvitationArtwork";

interface PhoneInvitationProps {
  template: InvitationTemplate;
  className?: string;
  floating?: boolean;
}

export function PhoneInvitation({ template, className, floating = false }: PhoneInvitationProps) {
  return (
    <div className={cn("mx-auto w-full max-w-[19rem]", floating && "float-device", className)}>
      <div className="phone-device">
        <div className="phone-island" />
        <div className="phone-screen">
          <InvitationArtwork template={template} />
        </div>
      </div>
    </div>
  );
}
