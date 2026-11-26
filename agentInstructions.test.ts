import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const read = (file: string): string =>
  readFileSync(resolve(process.cwd(), file), "utf8");

const memoryLines = read(".bolt/memory.md").split(/\r?\n/);
const promptFirstLine = read(".bolt/prompt").split(/\r?\n/)[0] ?? "";

// R1: Bolt loads .bolt/memory.md and .bolt/prompt automatically, AGENTS.md is
// not. These files must not contradict the Precedence section of AGENTS.md.
describe("agent instruction files (R1)", () => {
  it("memory.md does not call .bolt/prompt authoritative", () => {
    const offending = memoryLines.filter(
      (l) => l.includes(".bolt/prompt") && /authoritative/i.test(l)
    );
    expect(offending).toEqual([]);
  });

  it("memory.md has no pending or unresolved TypeScript note", () => {
    const offending = memoryLines.filter(
      (l) =>
        (/\b(pending|unresolved)\b/i.test(l) &&
          /(typescript|\bTS\b|\b5\.[56]\.\d)/i.test(l)) ||
        /5\.6\.3\b.*\binstalled\b|\binstalled\b.*5\.6\.3/i.test(l)
    );
    expect(offending).toEqual([]);
  });

  it("memory.md records the typescript ~5.5.4 pin as applied", () => {
    expect(
      memoryLines.some((l) => l.includes("~5.5.4") && /\bapplied\b/i.test(l))
    ).toBe(true);
  });

  it(".bolt/prompt starts by saying AGENTS.md takes precedence", () => {
    expect(promptFirstLine).toMatch(/AGENTS\.md/);
    expect(promptFirstLine).toMatch(/takes precedence/i);
  });
});