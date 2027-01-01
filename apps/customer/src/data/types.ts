export type TemplateId = 'the-document' | 'the-chest' | 'the-story-book';
export type PackageId = 'starter' | 'premium' | 'royal';
export interface Wording {
  bride: string; groom: string; storyTitle: string; story: string;
  dateLabel: string; timeLabel: string; venueType: 'قاعة' | 'بيت';
  venueName: string; venueAddress: string; mapUrl: string;
  guestGreeting: string; rsvpTitle: string; rsvpText: string;
  companionsAllowance: number; footer: string; accent: string;
}
export interface Invitation {
  id: string; title: string; template: TemplateId; pkg: PackageId;
  status: 'مسودة' | 'منشورة' | 'مقفلة التحرير' | 'منتهية';
  eventAt: string; lockAt: string; expiresAt: string; capacity: number;
  wording: Wording;
}
export interface Guest { id: string; name: string; group: string; rsvp: 'أكّد' | 'اعتذر' | 'بانتظار الرد'; companions: number; checkedIn: boolean; }
export interface CustomerDataAdapter {
  invitations(): Invitation[]; guests(): Guest[];
}
