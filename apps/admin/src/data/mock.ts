import type { AdminDataAdapter } from './adapter';
import type { Payment, Session, StaffMember } from './types';

// DEMO DATA ONLY — sample names/numbers for design review. Not connected to any backend.
const delay = (ms = 450) => new Promise((r) => setTimeout(r, ms));

let payments: Payment[] = [
  { id: 'p1', orderId: 'o1', couple: 'ليان وعمر', method: 'SuperQi', amount: 25000, status: 'pending' },
  { id: 'p2', orderId: 'o2', couple: 'سارة ومحمد', method: 'Zain Cash', amount: 45000, status: 'pending' },
];
let staff: StaffMember[] = [
  { id: 's1', name: 'أدمن تجريبي', permissions: ['orders.review', 'templates.manage'] },
];

export const mockAdapter: AdminDataAdapter = {
  async demoLogin(email, _password, totp) {
    await delay();
    if (!email.includes('@') || totp.length !== 6) throw new Error('بيانات الدخول التجريبية غير مكتملة');
    const session: Session = {
      name: 'علي — المالك', role: 'owner',
      permissions: ['orders.review', 'payments.confirm', 'customers.view', 'templates.manage', 'packages.prices', 'staff.manage', 'audit.view'],
    };
    return session;
  },
  async overview() { await delay(); return { pendingOrders: 3, pendingPayments: payments.filter((p) => p.status === 'pending').length, activeInvitations: 148, monthRevenue: 925000 }; },
  async orders() {
    await delay();
    return [
      { id: 'o1', couple: 'ليان وعمر', city: 'بغداد', pkg: 'مميزة', date: '14 شباط 2027', amount: 25000, status: 'awaiting_approval' },
      { id: 'o2', couple: 'سارة ومحمد', city: 'البصرة', pkg: 'ملكية +100 دعوة', date: '20 شباط 2027', amount: 45000, status: 'awaiting_approval' },
      { id: 'o3', couple: 'ريم وكرار', city: 'النجف', pkg: 'مميزة', date: '6 آذار 2027', amount: 25000, status: 'active' },
      { id: 'o4', couple: 'هدى وأحمد', city: 'الموصل', pkg: 'بداية', date: '13 آذار 2027', amount: 15000, status: 'active' },
      { id: 'o5', couple: 'نور وحسين', city: 'أربيل', pkg: 'بداية', date: '27 آذار 2027', amount: 15000, status: 'awaiting_payment' },
    ];
  },
  async payments() { await delay(); return [...payments]; },
  async decidePayment(id, decision) {
    await delay();
    payments = payments.map((p) => (p.id === id ? { ...p, status: decision } : p));
    return payments.find((p) => p.id === id)!;
  },
  async customers() {
    await delay();
    return [
      { id: 'c1', name: 'ريم وكرار', plan: 'مميزة', guests: '212 / 300', status: 'active' },
      { id: 'c2', name: 'هدى وأحمد', plan: 'بداية', guests: '—', status: 'active' },
      { id: 'c3', name: 'ليان وعمر', plan: 'مميزة', guests: '0 / 300', status: 'awaiting_activation' },
    ];
  },
  async packages() {
    await delay();
    return [
      { id: 'starter', name: 'بداية', price: 15000, detail: 'رابط مشترك · تأكيد حضور ومرافقون — بدون QR' },
      { id: 'premium', name: 'مميزة', price: 25000, detail: '300 دعوة — روابط خاصة · RSVP · QR' },
      { id: 'royal', name: 'ملكية', price: 40000, detail: '500 دعوة — فتحة متحركة · تحليلات · تصدير' },
    ];
  },
  async templateGroups() {
    await delay();
    return [
      { id: 't1', name: 'ظل الشناشيل', templates: 'ورد الشناشيل · ليل بغداد', status: 'published' },
      { id: 't2', name: 'رخام الموصل', templates: 'ديوان الياسمين · أرابيسك', status: 'published' },
      { id: 't3', name: 'طابوق بغداد', templates: 'مرايا القوس · نور الذهب', status: 'review' },
    ];
  },
  async staff() { await delay(); return staff.map((s) => ({ ...s, permissions: [...s.permissions] })); },
  async setPermission(staffId, permission, granted) {
    await delay(200);
    staff = staff.map((s) => s.id === staffId
      ? { ...s, permissions: granted ? [...new Set([...s.permissions, permission as StaffMember['permissions'][number]])] : s.permissions.filter((p) => p !== permission) }
      : s);
    return staff.find((s) => s.id === staffId)!;
  },
  async audit() {
    await delay();
    return [
      { id: 'a1', action: 'اعتماد دفع', detail: 'طلب ريم وكرار، 25,000 سوبر كي', when: 'اليوم 14:02', actor: 'علي' },
      { id: 'a2', action: 'تفعيل دعوة', detail: 'هدى وأحمد، باقة بداية', when: 'أمس 19:40', actor: 'علي' },
      { id: 'a3', action: 'تغيير صلاحية', detail: 'منح إدارة القوالب للأدمن', when: 'أمس 18:15', actor: 'علي' },
      { id: 'a4', action: 'دخول ناجح', detail: 'تحقق بخطوتين', when: 'أمس 18:10', actor: 'علي' },
    ];
  },
};
