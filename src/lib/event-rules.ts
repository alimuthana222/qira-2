export const EVENT_EXPIRATION_HOURS = 72;
export const VALIDITY_EXTENSION_HOURS = 168;
export const EDITING_LOCK_HOURS_BEFORE_EVENT = 1;

const HOUR_IN_MS = 60 * 60 * 1000;

export interface EventTimeline {
  eventStartsAt: Date;
  editingLocksAt: Date;
  originalExpiresAt: Date;
  expiresAt: Date;
}

function addHours(date: Date, hours: number): Date {
  return new Date(date.getTime() + hours * HOUR_IN_MS);
}

export function getEventTimeline(
  eventStartsAt: Date,
  hasApprovedValidityExtension = false,
): EventTimeline {
  if (Number.isNaN(eventStartsAt.getTime())) {
    throw new Error("A valid event start timestamp is required.");
  }

  const originalExpiresAt = addHours(eventStartsAt, EVENT_EXPIRATION_HOURS);

  return {
    eventStartsAt: new Date(eventStartsAt),
    editingLocksAt: addHours(eventStartsAt, -EDITING_LOCK_HOURS_BEFORE_EVENT),
    originalExpiresAt,
    // The extension always starts at the original expiration, never at purchase time.
    expiresAt: hasApprovedValidityExtension
      ? addHours(originalExpiresAt, VALIDITY_EXTENSION_HOURS)
      : originalExpiresAt,
  };
}

// Display/test helpers only. Phase 2 must enforce these decisions in PostgreSQL.
export function isEditingLocked(eventStartsAt: Date, now: Date): boolean {
  return now.getTime() >= getEventTimeline(eventStartsAt).editingLocksAt.getTime();
}

export function isInvitationExpired(eventStartsAt: Date, now: Date, extended = false): boolean {
  return now.getTime() >= getEventTimeline(eventStartsAt, extended).expiresAt.getTime();
}
