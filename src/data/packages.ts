export type PackageId = "starter" | "premium" | "royal";

export type Entitlement =
  | "sharedLink"
  | "whatsAppSharing"
  | "venueMap"
  | "guestLinks"
  | "rsvp"
  | "guestManagement"
  | "companions"
  | "guestQr"
  | "photoGallery"
  | "animatedWelcome"
  | "guestGroups"
  | "advancedAnalytics"
  | "exports"
  | "prioritySupport";

export interface QiraPackage {
  id: PackageId;
  nameAr: string;
  nameEn: string;
  priceIqd: number;
  includedInvitations: number;
  eventLimit: 1;
  description: string;
  featured: boolean;
  entitlements: readonly Entitlement[];
}

const starterEntitlements = ["sharedLink", "whatsAppSharing", "venueMap", "rsvp", "companions"] as const;
const premiumEntitlements = [
  ...starterEntitlements,
  "guestLinks",
  "guestManagement",
  "guestQr",
  "photoGallery",
] as const;
const royalEntitlements = [
  ...premiumEntitlements,
  "animatedWelcome",
  "guestGroups",
  "advancedAnalytics",
  "exports",
  "prioritySupport",
] as const;

export const packages: readonly QiraPackage[] = [
  {
    id: "starter",
    nameAr: "بداية",
    nameEn: "Starter",
    priceIqd: 15_000,
    includedInvitations: 0,
    eventLimit: 1,
    description: "دعوة أنيقة واحدة برابط عام، وتأكيد حضور مع عدد المرافقين من كل ضيف.",
    featured: false,
    entitlements: starterEntitlements,
  },
  {
    id: "premium",
    nameAr: "مميزة",
    nameEn: "Premium",
    priceIqd: 25_000,
    includedInvitations: 300,
    eventLimit: 1,
    description: "تجربة شخصية لكل ضيف، من الدعوة حتى تأكيد الحضور.",
    featured: true,
    entitlements: premiumEntitlements,
  },
  {
    id: "royal",
    nameAr: "ملكية",
    nameEn: "Royal",
    priceIqd: 40_000,
    includedInvitations: 500,
    eventLimit: 1,
    description: "إدارة متكاملة لضيوفك وتقارير تليق بتفاصيل مناسبتك.",
    featured: false,
    entitlements: royalEntitlements,
  },
];

export const ADDITIONAL_INVITATIONS_BLOCK_SIZE = 100;
export const ADDITIONAL_INVITATIONS_BLOCK_PRICE_IQD = 5_000;
export const VALIDITY_EXTENSION_PRICE_IQD = 5_000;
export const CUSTOM_DESIGN_PRICE_IQD = 15_000;

export function getPackage(id: PackageId): QiraPackage {
  const selected = packages.find((item) => item.id === id);
  if (!selected) throw new Error(`Unknown package: ${id}`);
  return selected;
}

export function hasEntitlement(pkg: QiraPackage, entitlement: Entitlement): boolean {
  return pkg.entitlements.includes(entitlement);
}

export function calculateAdditionalInvitationsPrice(blockCount: number): number {
  if (!Number.isInteger(blockCount) || blockCount < 0) {
    throw new Error("Additional invitation blocks must be a non-negative integer.");
  }
  return blockCount * ADDITIONAL_INVITATIONS_BLOCK_PRICE_IQD;
}

export function formatIqd(amount: number): string {
  return `${new Intl.NumberFormat("en-US").format(amount)} IQD`;
}
