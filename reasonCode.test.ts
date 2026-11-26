import { describe, it, expect } from "vitest";
import { checkAvailability, type Booking } from "@/canBook";

// Fixed scenario per spec: NOW = 540 (09:00), one booking 10:00–11:00.
const NOW = 540;
const EXISTING: Booking[] = [[600, 660]];

describe("checkAvailability reasonCode per branch", () => {
  it("EMPTY_INPUT — NaN start", () => {
    const r = checkAvailability(NaN, 600, NOW, false, EXISTING);
    expect(r.reasonCode).toBe("EMPTY_INPUT");
    expect(r.available).toBe(false);
    expect(r.message).toBe("Please enter both start and end time.");
  });

  it("BLOCKED — 660–720 with blocked=true", () => {
    const r = checkAvailability(660, 720, NOW, true, EXISTING);
    expect(r.reasonCode).toBe("BLOCKED");
    expect(r.available).toBe(false);
    expect(r.message).toBe(
      "This room is currently blocked and cannot be used."
    );
  });

  it("INVALID_RANGE — 720–700", () => {
    const r = checkAvailability(720, 700, NOW, false, EXISTING);
    expect(r.reasonCode).toBe("INVALID_RANGE");
    expect(r.available).toBe(false);
    expect(r.message).toBe("End time must be after start time.");
  });

  it("PAST_START — 540–570", () => {
    const r = checkAvailability(540, 570, NOW, false, EXISTING);
    expect(r.reasonCode).toBe("PAST_START");
    expect(r.available).toBe(false);
    expect(r.message).toBe(
      "Start time must be after the current time (09:00)."
    );
  });

  it("TOO_LONG — 720–841 (121 min)", () => {
    const r = checkAvailability(720, 841, NOW, false, EXISTING);
    expect(r.reasonCode).toBe("TOO_LONG");
    expect(r.available).toBe(false);
    expect(r.message).toBe(
      "Maximum duration is 120 minutes (your request is 121 minutes)."
    );
  });

  it("OVERLAP — 630–690", () => {
    const r = checkAvailability(630, 690, NOW, false, EXISTING);
    expect(r.reasonCode).toBe("OVERLAP");
    expect(r.available).toBe(false);
    expect(r.message).toBe("Overlaps with existing booking 10:00–11:00.");
  });

  it("AVAILABLE — 660–720 (endpoint-touch allowed)", () => {
    const r = checkAvailability(660, 720, NOW, false, EXISTING);
    expect(r.reasonCode).toBe("AVAILABLE");
    expect(r.available).toBe(true);
    expect(r.message).toBe("Room A-101 is available 11:00–12:00.");
  });
});