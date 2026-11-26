import { describe, it, expect } from "vitest";
import {
  validateInput,
  validateExplanation,
  fallbackFor,
  explainAvailability,
  type ExplainInput,
} from "@/explain";

const base: ExplainInput = {
  roomLabel: "A-101",
  start: "10:30",
  end: "11:30",
  isAvailable: false,
  reasonCode: "OVERLAP",
};

describe("fallbackFor", () => {
  it("has one fixed sentence per reasonCode", () => {
    for (const code of [
      "AVAILABLE",
      "EMPTY_INPUT",
      "INVALID_RANGE",
      "PAST_START",
      "TOO_LONG",
      "BLOCKED",
      "OVERLAP",
    ] as const) {
      const text = fallbackFor(code);
      expect(text.length).toBeGreaterThan(0);
      expect(text.endsWith(".")).toBe(true);
    }
  });
});

describe("validateInput", () => {
  it("accepts HH:MM up to 5 characters", () => {
    expect(validateInput(base)).toBe(true);
  });
  it("rejects wrong format, too long or empty", () => {
    expect(validateInput({ ...base, start: "9:3" })).toBe(false);
    expect(validateInput({ ...base, start: "09:300" })).toBe(false);
    expect(validateInput({ ...base, end: "" })).toBe(false);
  });
});

describe("validateExplanation", () => {
  it("accepts a valid plain explanation", () => {
    expect(validateExplanation("The slot overlaps a booking.", base)).toBe(
      true
    );
  });
  it("rejects text longer than 300 characters", () => {
    expect(validateExplanation("x".repeat(301), base)).toBe(false);
  });
  it("rejects contradiction of the status", () => {
    expect(
      validateExplanation(
        "Room A-101 is available from 10:30 to 11:30.",
        base
      )
    ).toBe(false);
  });
  it("rejects an invented time", () => {
    expect(
      validateExplanation(
        "Blocked until 11:15, so 10:30 to 11:30 fails.",
        base
      )
    ).toBe(false);
  });
  it("rejects HTML and Markdown", () => {
    expect(validateExplanation("<b>Overlap</b> found.", base)).toBe(false);
    expect(validateExplanation("**Overlap** found.", base)).toBe(false);
  });
});

describe("explainAvailability fallbacks", () => {
  it("falls back on timeout mode", async () => {
    const res = await explainAvailability(base, "timeout");
    expect(res.isFallback).toBe(true);
    expect(res.text).toBe(fallbackFor("OVERLAP"));
  });
  it("falls back on error mode", async () => {
    const res = await explainAvailability(base, "error");
    expect(res.isFallback).toBe(true);
  });
  it("falls back on no-key mode", async () => {
    const res = await explainAvailability(base, "no-key");
    expect(res.isFallback).toBe(true);
  });
  it("falls back on bad-output mode (contradiction)", async () => {
    const res = await explainAvailability(base, "bad-output");
    expect(res.isFallback).toBe(true);
  });
  it("returns adapter text in ok mode", async () => {
    const res = await explainAvailability(base, "ok");
    expect(res.isFallback).toBe(false);
  });
});
