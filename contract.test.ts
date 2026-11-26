import { describe, it, expect } from "vitest";
import { checkAvailability, type Booking } from "@/canBook";
import { toRequest } from "@/request";

const NOW = 540; // 09:00
const EXISTING: Booking[] = [[600, 660]]; // 10:00–11:00

function run(startHHMM: string, durationText: string, blocked = false) {
  const { start, end } = toRequest(startHHMM, durationText);
  // Pass the real array (not a copy) so T8 can prove it is not mutated (AC5).
  return checkAvailability(start, end, NOW, blocked, EXISTING);
}

describe("Practice #12 shared contract: start + duration", () => {
  it("T1 12:00 + 60 -> available, AVAILABLE", () => {
    const r = run("12:00", "60");
    expect(r.available).toBe(true);
    expect(r.reasonCode).toBe("AVAILABLE");
  });

  it("T2 10:30 + 60 -> unavailable, OVERLAP (AC4)", () => {
    const r = run("10:30", "60");
    expect(r.available).toBe(false);
    expect(r.reasonCode).toBe("OVERLAP");
  });

  it("T3 12:00 + 60, blocked -> unavailable, BLOCKED (AC3)", () => {
    const r = run("12:00", "60", true);
    expect(r.available).toBe(false);
    expect(r.reasonCode).toBe("BLOCKED");
  });

  it("T4 12:00 + 0 -> unavailable, INVALID_RANGE (AC1)", () => {
    const r = run("12:00", "0");
    expect(r.available).toBe(false);
    expect(r.reasonCode).toBe("INVALID_RANGE");
  });

  it("T5 12:00 + 121 -> unavailable, TOO_LONG (AC2)", () => {
    const r = run("12:00", "121");
    expect(r.available).toBe(false);
    expect(r.reasonCode).toBe("TOO_LONG");
  });

  it("T6 08:00 + 30 -> unavailable, PAST_START (AC1)", () => {
    const r = run("08:00", "30");
    expect(r.available).toBe(false);
    expect(r.reasonCode).toBe("PAST_START");
  });

  it("T7 09:30 + 30 (ends 10:00) -> available, AVAILABLE (AC4 touching)", () => {
    const r = run("09:30", "30");
    expect(r.available).toBe(true);
    expect(r.reasonCode).toBe("AVAILABLE");
  });

  it("T8 existing bookings unchanged after T1-T7 (AC5)", () => {
    run("12:00", "60");
    run("10:30", "60");
    run("12:00", "60", true);
    run("12:00", "0");
    run("12:00", "121");
    run("08:00", "30");
    run("09:30", "30");
    expect(EXISTING).toEqual([[600, 660]]);
    expect(EXISTING.length).toBe(1);
  });

  it("empty duration -> EMPTY_INPUT (AC6)", () => {
    const r = run("12:00", "");
    expect(r.available).toBe(false);
    expect(r.reasonCode).toBe("EMPTY_INPUT");
  });
});