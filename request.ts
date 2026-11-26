import { toMinutes } from "@/time";

/**
 * Converts the shared "start time + duration" contract into the
 * { start, end } pair expected by checkAvailability.
 * Empty or non-integer input yields NaN so checkAvailability
 * returns EMPTY_INPUT (AC6).
 */
export interface RequestTimes {
  start: number;
  end: number;
}

export function toRequest(
  startHHMM: string,
  durationText: string
): RequestTimes {
  const start = toMinutes(startHHMM);
  const parsedDuration = Number(durationText);
  const duration =
    durationText.trim() === "" || !Number.isInteger(parsedDuration)
      ? NaN
      : parsedDuration;
  const end = start + duration;
  return { start, end };
}