import type { InvitationTemplate } from "@/data/templates";
import { cn } from "@/lib/utils";
import { InvitationArtwork } from "./InvitationArtwork";

interface PhoneInvitationProps {
  template: InvitationTemplate;
  className?: string;
  floating?: boolean;
  openingCue?: boolean;
}

/**
 * Portrait invitation-paper preview: the invitation artwork as a designed
 * sheet of paper. This is not a realistic phone frame or phone mockup.
 * (Component name kept from the earlier phone-mockup version to avoid churn.)
 */
export function PhoneInvitation({
  template,
  className,
  floating = false,
  openingCue = false,
}: PhoneInvitationProps) {
  return (
    <div
      className={cn(
        "invitation-sheet mx-auto w-full max-w-[21rem]",
        floating && "float-sheet",
        className,
      )}
    >
      <div className="aspect-[3/4.15]">
        <InvitationArtwork template={template} openingCue={openingCue} />
      </div>
    </div>
  );
}
