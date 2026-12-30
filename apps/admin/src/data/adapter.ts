import type { AuditEntry, Customer, Order, Overview, Payment, Pkg, Session, StaffMember, TemplateGroup } from './types';

/**
 * Data adapter boundary.
 * The UI talks ONLY to this interface. Today it is backed by mock data
 * (./mock.ts). When the real backend is ready, implement this same
 * interface against the API and swap the export in ./index.ts —
 * no UI changes needed.
 */
export interface AdminDataAdapter {
  /** DEMO ONLY — not real authentication. Real login must be server-side with mandatory TOTP. */
  demoLogin(email: string, password: string, totp: string): Promise<Session>;
  overview(): Promise<Overview>;
  orders(): Promise<Order[]>;
  payments(): Promise<Payment[]>;
  decidePayment(id: string, decision: 'approved' | 'rejected'): Promise<Payment>;
  customers(): Promise<Customer[]>;
  packages(): Promise<Pkg[]>;
  templateGroups(): Promise<TemplateGroup[]>;
  staff(): Promise<StaffMember[]>;
  setPermission(staffId: string, permission: string, granted: boolean): Promise<StaffMember>;
  audit(): Promise<AuditEntry[]>;
}
