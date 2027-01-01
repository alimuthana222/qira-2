import type { CustomerDataAdapter, Invitation, Guest } from './types';
// Mock data only — backend is stopped; nothing here is connected or saved server-side.
const baseWording = {
  bride: 'ليان', groom: 'عمر',
  storyTitle: 'حكايتنا', story: 'بدأت الحكاية بلقاءٍ عابر، وكبرت حتى صارت وعدًا بالعمر كله. ويسعدنا أن تكونوا شهود أول سطرٍ فيها.',
  dateLabel: 'الأحد ١٨ نيسان ٢٠٢٧', timeLabel: 'السابعة مساءً',
  venueType: 'قاعة' as const, venueName: 'قصر الأصالة', venueAddress: 'بغداد — المنصور',
  mapUrl: 'https://maps.google.com/?q=Baghdad',
  guestGreeting: 'إلى ضيفنا الكريم', rsvpTitle: 'حضورك يُكمل فرحتنا',
  rsvpText: 'نرجو تأكيد حضورك، ويسعدنا استقبال مرافقيك.',
  companionsAllowance: 2, footer: 'قِرى — دعوة تليق بحكايتكما', accent: '#8C4A5B',
};
const invitations: Invitation[] = [
  { id: 'inv-1', title: 'زفاف ليان وعمر', template: 'the-document', pkg: 'premium', status: 'منشورة', eventAt: '١٨ نيسان ٢٠٢٧ — ٧ مساءً', lockAt: 'يُقفل التحرير قبل ساعة من الحفل', expiresAt: 'تنتهي بعد الحفل بـ٧٢ ساعة', capacity: 300, wording: { ...baseWording } },
  { id: 'inv-2', title: 'زفاف ليان وعمر — نسخة العائلة', template: 'the-chest', pkg: 'starter', status: 'مسودة', eventAt: '١٨ نيسان ٢٠٢٧ — ٧ مساءً', lockAt: 'يُقفل التحرير قبل ساعة من الحفل', expiresAt: 'تنتهي بعد الحفل بـ٧٢ ساعة', capacity: 0, wording: { ...baseWording, venueType: 'بيت', venueName: 'بيت العائلة', accent: '#743C4C' } },
  { id: 'inv-3', title: 'حفل سابق — مثال منتهٍ', template: 'the-story-book', pkg: 'royal', status: 'منتهية', eventAt: '٢٠ كانون الأول ٢٠٢٦', lockAt: 'التحرير مقفل', expiresAt: 'انتهت الدعوة', capacity: 500, wording: { ...baseWording } },
];
const guests: Guest[] = [
  { id: 'g1', name: 'أحمد حسن', group: 'العائلة', rsvp: 'أكّد', companions: 2, checkedIn: false },
  { id: 'g2', name: 'سارة محمد', group: 'الأصدقاء', rsvp: 'أكّد', companions: 1, checkedIn: true },
  { id: 'g3', name: 'علي كريم', group: 'العمل', rsvp: 'بانتظار الرد', companions: 0, checkedIn: false },
  { id: 'g4', name: 'نور الهدى', group: 'العائلة', rsvp: 'اعتذر', companions: 0, checkedIn: false },
  { id: 'g5', name: 'حسين جاسم', group: 'الأصدقاء', rsvp: 'أكّد', companions: 3, checkedIn: false },
];
export const mockAdapter: CustomerDataAdapter = {
  invitations: () => structuredClone(invitations),
  guests: () => structuredClone(guests),
};
export const TEMPLATES = [
  { id: 'the-document' as const, name: 'الوثيقة', desc: 'عقد يُكتب بالحبر ويوقّعه الضيف شاهدًا', preview: 'https://qira-iq.me/templates/the-document/preview/' },
  { id: 'the-chest' as const, name: 'صندوق الجهاز', desc: 'أدراج يفتحها الضيف بيده واحدًا واحدًا', preview: 'https://qira-iq.me/templates/the-chest/preview/' },
  { id: 'the-story-book' as const, name: 'دفتر الحكاية', desc: 'صفحات قطنية تُقلَّب بهدوء', preview: 'https://qira-iq.me/templates/the-story-book/preview/' },
];
export const PACKAGES = [
  { id: 'starter' as const, name: 'الأساسية', price: '١٥٬٠٠٠ د.ع', note: 'رابط عام مشترك، الضيف يكتب اسمه، تأكيد حضور ومرافقون' },
  { id: 'premium' as const, name: 'المميزة', price: '٢٥٬٠٠٠ د.ع', note: '٣٠٠ دعوة، رابط خاص لكل ضيف باسمه، QR ولوحة ضيوف' },
  { id: 'royal' as const, name: 'الملكية', price: '٤٠٬٠٠٠ د.ع', note: '٥٠٠ دعوة، مجموعات وإحصائيات وتصدير وأولوية دعم' },
];
