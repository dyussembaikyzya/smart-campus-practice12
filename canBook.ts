import { formatTime } from "@/time";

export type Booking = [number, number];

export type ReasonCode =
  | "AVAILABLE"
  | "EMPTY_INPUT"
  | "INVALID_RANGE"
  | "PAST_START"
  | "TOO_LONG"
  | "BLOCKED"
  | "OVERLAP";

/** Old public contract of canBook: unchanged. */
export interface CanBookResult {
  available: boolean;
  message: string;
}

/** Extended result for the explanation feature (Practice #11). */
export interface CheckResult extends CanBookResult {
  reasonCode: ReasonCode;
}

/**
 * Pure function that checks whether Room A-101 can be booked for the
 * given time range. Returns an Available / Unavailable result with a
 * specific reason. Does NOT create, modify, or persist any booking.
 *
 * Rules:
 *  AC1  0 <= start < end <= 1440; start must be strictly after now
 *  AC2  Duration must not exceed 120 minutes (exactly 120 is allowed)
 *  AC3  Reject when the room is blocked
 *  AC4  Reject overlap with existing bookings (endpoint-touch is allowed)
 *  AC5  Return a clear Available / Unavailable result
 *  AC6  Return a specific validation message
 */
export function checkAvailability(
  start: number,
  end: number,
  now: number,
  blocked: boolean,
  existing: Booking[]
): CheckResult {
  // Guard — reject non-finite or non-integer inputs (empty / invalid time fields)
  if (!Number.isInteger(start) || !Number.isInteger(end)) {
    return {
      available: false,
      message: "Please enter both start and end time.",
      reasonCode: "EMPTY_INPUT",
    };
  }

  // AC3 — reject when blocked
  if (blocked) {
    return {
      available: false,
      message: "This room is currently blocked and cannot be used.",
      reasonCode: "BLOCKED",
    };
  }

  // AC1 — validate time range and ordering
  if (start < 0) {
    return {
      available: false,
      message: "Start time must be at least 00:00.",
      reasonCode: "INVALID_RANGE",
    };
  }
  if (end > 1440) {
    return {
      available: false,
      message: "End time must be at most 24:00.",
      reasonCode: "INVALID_RANGE",
    };
  }
  if (start >= end) {
    return {
      available: false,
      message: "End time must be after start time.",
      reasonCode: "INVALID_RANGE",
    };
  }
  if (start <= now) {
    return {
      available: false,
      message: `Start time must be after the current time (${formatTime(now)}).`,
      reasonCode: "PAST_START",
    };
  }

  // AC2 — duration cap (exactly 120 is allowed)
  const duration = end - start;
  if (duration > 120) {
    return {
      available: false,
      message: `Maximum duration is 120 minutes (your request is ${duration} minutes).`,
      reasonCode: "TOO_LONG",
    };
  }

  // AC4 — overlap check (endpoint-touch does NOT overlap)
  for (const [bStart, bEnd] of existing) {
    if (start < bEnd && end > bStart) {
      return {
        available: false,
        message: `Overlaps with existing booking ${formatTime(bStart)}–${formatTime(bEnd)}.`,
        reasonCode: "OVERLAP",
      };
    }
  }

  // AC5 / AC6 — available
  return {
    available: true,
    message: `Room A-101 is available ${formatTime(start)}–${formatTime(end)}.`,
    reasonCode: "AVAILABLE",
  };
}

/**
 * Old contract kept for existing callers and tests: returns only
 * { available, message }. The decision itself comes from checkAvailability,
 * so there is a single source of truth.
 */
export function canBook(
  start: number,
  end: number,
  now: number,
  blocked: boolean,
  existing: Booking[]
): CanBookResult {
  const { available, message } = checkAvailability(
    start,
    end,
    now,
    blocked,
    existing
  );
  return { available, message };
}