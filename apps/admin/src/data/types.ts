export type Role = 'owner' | 'admin';
export type Permission =
  | 'orders.review' | 'payments.confirm' | 'customers.view'
  | 'templates.manage' | 'packages.prices' | 'staff.manage' | 'audit.view';

export interface Session { name: string; role: Role; permissions: Permission[] }
export interface Order { id: string; couple: string; city: string; pkg: string; date: string; amount: number; status: 'awaiting_payment' | 'awaiting_approval' | 'active' }
export interface Payment { id: string; orderId: string; couple: string; method: 'SuperQi' | 'Zain Cash'; amount: number; status: 'pending' | 'approved' | 'rejected' }
export interface Customer { id: string; name: string; plan: string; guests: string; status: 'active' | 'awaiting_activation' }
export interface Pkg { id: string; name: string; price: number; detail: string }
export interface TemplateGroup { id: string; name: string; templates: string; status: 'published' | 'review' }
export interface StaffMember { id: string; name: string; permissions: Permission[] }
export interface AuditEntry { id: string; action: string; detail: string; when: string; actor: string }
export interface Overview { pendingOrders: number; pendingPayments: number; activeInvitations: number; monthRevenue: number }
