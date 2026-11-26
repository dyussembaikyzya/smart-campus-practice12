import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const pkg = JSON.parse(
  readFileSync(resolve(process.cwd(), "package.json"), "utf8"),
);
const BANNED = "@supabase/supabase-js";

describe("dependency guard", () => {
  // The app must not ship a backend client (AGENTS.md: no backend client packages).
  it("does not list the backend client in dependencies", () => {
    expect(Object.keys(pkg.dependencies ?? {})).not.toContain(BANNED);
  });

  it("does not list the backend client in devDependencies", () => {
    expect(Object.keys(pkg.devDependencies ?? {})).not.toContain(BANNED);
  });
});
