import { describe, it, expect, vi } from "vitest";
import {
  explainWith,
  explainAvailability,
  mockAdapter,
  fallbackFor,
  type ExplainAdapter,
  type ExplainInput,
  type MockMode,
} from "@/explain";

// Fictional inputs only.
const unavailable: ExplainInput = {
  roomLabel: "A-101",
  start: "10:30",
  end: "11:30",
  isAvailable: false,
  reasonCode: "OVERLAP",
};

const available: ExplainInput = {
  roomLabel: "A-101",
  start: "11:00",
  end: "12:00",
  isAvailable: true,
  reasonCode: "AVAILABLE",
};

function recordingAdapter(reply: string) {
  const calls: ExplainInput[] = [];
  const adapter: ExplainAdapter = async (input) => {
    calls.push(input);
    return reply;
  };
  return { adapter, calls };
}

describe("explainWith: injected backend", () => {
  // The explanation never decides availability and does not mutate the ExplainInput.
  it("passes the input unchanged and returns validated adapter text", async () => {
    const snapshot = { ...unavailable };
    const { adapter, calls } = recordingAdapter("The slot overlaps a booking.");
    const res = await explainWith(unavailable, adapter);
    expect(calls).toEqual([snapshot]);
    expect(unavailable).toEqual(snapshot);
    expect(res).toEqual({ text: "The slot overlaps a booking.", isFallback: false });
    expect(Object.keys(res).sort()).toEqual(["isFallback", "text"]);
  });

  it("does not call the adapter when the input gate fails", async () => {
    const { adapter, calls } = recordingAdapter("The slot overlaps a booking.");
    const res = await explainWith({ ...unavailable, start: "9:30" }, adapter);
    expect(calls).toHaveLength(0);
    expect(res).toEqual({ text: fallbackFor("OVERLAP"), isFallback: true });
  });

  it("falls back when the adapter rejects", async () => {
    const failing: ExplainAdapter = () => Promise.reject(new Error("failure"));
    const res = await explainWith(unavailable, failing);
    expect(res).toEqual({ text: fallbackFor("OVERLAP"), isFallback: true });
  });

  it("falls back when the adapter throws synchronously", async () => {
    const throwing: ExplainAdapter = () => {
      throw new Error("sync failure");
    };
    const res = await explainWith(unavailable, throwing);
    expect(res).toEqual({ text: fallbackFor("OVERLAP"), isFallback: true });
  });

  it("falls back when the adapter output contradicts the status", async () => {
    const { adapter } = recordingAdapter(
      "Room A-101 is not available from 11:00 to 12:00."
    );
    const res = await explainWith(available, adapter);
    expect(res).toEqual({ text: fallbackFor("AVAILABLE"), isFallback: true });
  });

  it("falls back when the adapter is slower than the 3 s timeout", async () => {
    vi.useFakeTimers();
    try {
      // Valid text, but late: only the timeout can cause the fallback.
      const slow: ExplainAdapter = () =>
        new Promise<string>((resolve) =>
          setTimeout(() => resolve("The slot overlaps a booking."), 3500)
        );
      const pending = explainWith(unavailable, slow);
      await vi.advanceTimersByTimeAsync(3000);
      const res = await pending;
      expect(res).toEqual({ text: fallbackFor("OVERLAP"), isFallback: true });
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("explainAvailability wrapper", () => {
  it("wrapper delegates to explainWith with the mock adapter", async () => {
    const modes: MockMode[] = ["ok", "error", "no-key", "bad-output"];
    for (const input of [unavailable, available]) {
      for (const mode of modes) {
        const viaWrapper = await explainAvailability(input, mode);
        const direct = await explainWith(input, (i) => mockAdapter(i, mode));
        expect(viaWrapper).toEqual(direct);
      }
    }
  });
});