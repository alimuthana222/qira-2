import { describe, expect, it } from "vitest";
import { getPackage, hasEntitlement, calculateAdditionalInvitationsPrice, CUSTOM_DESIGN_PRICE_IQD, VALIDITY_EXTENSION_PRICE_IQD } from "@/data/packages";
import { getEventTimeline, isEditingLocked, isInvitationExpired } from "@/lib/event-rules";

describe("QIRA commercial rules", () => {
  it.each([ ["starter", 15000, 0], ["premium", 25000, 300], ["royal", 40000, 500] ] as const)("%s has its exact price and invitation allowance", (id, price, allowance) => {
    expect(getPackage(id).priceIqd).toBe(price);
    expect(getPackage(id).includedInvitations).toBe(allowance);
    expect(getPackage(id).eventLimit).toBe(1);
  });
  it("charges 5,000 IQD for each repeated additional 100-invitation block", () => {
    expect(calculateAdditionalInvitationsPrice(1)).toBe(5000);
    expect(calculateAdditionalInvitationsPrice(3)).toBe(15000);
    expect(() => calculateAdditionalInvitationsPrice(1.5)).toThrow();
  });
  it("prices custom design and the single extension exactly", () => {
    expect(CUSTOM_DESIGN_PRICE_IQD).toBe(15000);
    expect(VALIDITY_EXTENSION_PRICE_IQD).toBe(5000);
  });
  it("Starter includes RSVP and companions on the shared link, excludes individual guest features", () => {
    const starter = getPackage("starter");
    for (const feature of ["guestLinks", "guestQr", "guestManagement"] as const) expect(hasEntitlement(starter, feature)).toBe(false);
    expect(hasEntitlement(starter, "sharedLink")).toBe(true);
    expect(hasEntitlement(starter, "rsvp")).toBe(true);
    expect(hasEntitlement(starter, "companions")).toBe(true);
  });
  it("Premium includes links, RSVP, QR, companions, guest management, and photos", () => {
    for (const feature of ["guestLinks", "rsvp", "guestQr", "guestManagement", "companions", "photoGallery"] as const) expect(hasEntitlement(getPackage("premium"), feature)).toBe(true);
  });
  it("Royal alone includes animated welcome, groups, analytics, exports, and priority support", () => {
    for (const feature of ["animatedWelcome", "guestGroups", "advancedAnalytics", "exports", "prioritySupport"] as const) {
      expect(hasEntitlement(getPackage("royal"), feature)).toBe(true);
      expect(hasEntitlement(getPackage("premium"), feature)).toBe(false);
    }
  });
});

describe("QIRA exact event timestamps", () => {
  const start = new Date("2026-12-20T20:00:00+03:00");
  it("expires December 23 at 8 PM for a December 20 at 8 PM event", () => {
    expect(getEventTimeline(start).originalExpiresAt.toISOString()).toBe("2026-12-23T17:00:00.000Z");
  });
  it("extends from the original expiration by 168 hours, with no purchase timestamp input", () => {
    const timeline = getEventTimeline(start, true);
    expect(timeline.expiresAt.toISOString()).toBe("2026-12-30T17:00:00.000Z");
    expect(timeline.expiresAt.getTime() - timeline.originalExpiresAt.getTime()).toBe(168 * 3600000);
  });
  it("locks at 7 PM, not midnight or a calendar-date boundary", () => {
    expect(getEventTimeline(start).editingLocksAt.toISOString()).toBe("2026-12-20T16:00:00.000Z");
    expect(isEditingLocked(start, new Date("2026-12-20T15:59:59.999Z"))).toBe(false);
    expect(isEditingLocked(start, new Date("2026-12-20T16:00:00.000Z"))).toBe(true);
    expect(isEditingLocked(start, new Date("2026-12-21T16:00:00.000Z"))).toBe(true);
  });
  it("stays accessible during the event, then expires at the exact boundary", () => {
    expect(isInvitationExpired(start, start)).toBe(false);
    expect(isInvitationExpired(start, new Date("2026-12-23T16:59:59.999Z"))).toBe(false);
    expect(isInvitationExpired(start, new Date("2026-12-23T17:00:00.000Z"))).toBe(true);
    expect(isInvitationExpired(start, new Date("2026-12-23T17:00:00.000Z"), true)).toBe(false);
  });
  it("uses elapsed hours even across time-zone daylight transitions", () => {
    const transitionStart = new Date("2027-03-13T20:00:00-05:00");
    expect(getEventTimeline(transitionStart).expiresAt.getTime() - transitionStart.getTime()).toBe(72 * 3600000);
  });
});

describe("QIRA sample template dates", () => {
  it("keeps every displayed weekday consistent with its calendar date", async () => {
    const { invitationTemplates } = await import("@/data/templates");
    const months: Record<string, number> = {
      "كانون الثاني": 0,
      شباط: 1,
      آذار: 2,
      نيسان: 3,
      أيار: 4,
      حزيران: 5,
      تموز: 6,
      آب: 7,
      أيلول: 8,
      "تشرين الأول": 9,
      "تشرين الثاني": 10,
      "كانون الأول": 11,
    };
    const weekdays = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
    const toWesternDigits = (value: string) =>
      value.replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));

    for (const template of invitationTemplates) {
      const match = template.dateAr.match(/^(.+?)، ([٠-٩]+) (.+?) ([٠-٩]+)$/);
      expect(match, template.id).not.toBeNull();
      const [, weekday = "", day = "", month = "", year = ""] = match!;
      const date = new Date(
        Date.UTC(Number(toWesternDigits(year)), months[month] ?? 0, Number(toWesternDigits(day))),
      );
      expect(weekdays[date.getUTCDay()], template.id).toBe(weekday);
    }
  });
});

describe("QIRA template honesty", () => {
  it("has exactly three finished signature templates, «الوثيقة» then «صندوق الجهاز» then «دفتر الحكاية»; the rest are previews", async () => {
    const { invitationTemplates } = await import("@/data/templates");
    const signature = invitationTemplates.filter((t) => t.status === "signature");
    expect(signature.map((t) => t.id)).toEqual(["the-document", "the-chest", "the-story-book"]);
    expect(invitationTemplates[0]?.id).toBe("the-document");
    expect(invitationTemplates[1]?.id).toBe("the-chest");
    expect(invitationTemplates[2]?.id).toBe("the-story-book");
    expect(invitationTemplates.slice(3).every((t) => t.status === "preview")).toBe(true);
    expect(invitationTemplates).toHaveLength(9);
  });
  it("makes every template available with every package (no package restriction)", async () => {
    const { invitationTemplates } = await import("@/data/templates");
    for (const template of invitationTemplates) {
      expect("availableIn" in template, template.id).toBe(false);
    }
  });
});
