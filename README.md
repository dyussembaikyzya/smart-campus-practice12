# Smart Campus Room Availability Checker

## Purpose
A single-page tool that checks whether room A-101 is available for a
requested time slot. The page only checks availability; it never creates,
saves or changes bookings.

## Scope
- One fictional room (A-101), fictional data only: no real people or rooms.
- Fixed current time NOW = 540 (09:00); one existing booking 10:00-11:00.
- No login, no backend, no database, no external APIs, no payments.

## Commands
- `npm ci` – install dependencies from package-lock.json
- `npm run dev` – start the dev server
- `npm run build` – production build
- `npm test` – run the Vitest suite
- `npm run lint` – ESLint
- `npm run typecheck` – TypeScript check

## Acceptance criteria
The acceptance criteria (AC1-AC6) and all project rules live in AGENTS.md,
which is the single source of truth for this repository.

## Mock explanation feature
An optional "Explain availability" button shows why the last check returned
its result. The explanation comes from a clearly labeled MOCK LLM adapter
(`src/explain.ts`): no network calls, no API keys, no real model. The mock's
output is untrusted: it is validated and replaced by a deterministic fallback
if it is invalid, slow or failing. Availability itself is always decided by
the deterministic rule engine `checkAvailability` in `src/canBook.ts`
(`canBook` is a wrapper with the old `{ available, message }` contract); the
explanation never changes the status shown and never creates or changes
bookings.

## Agent instructions
Coding agents must follow AGENTS.md (scope, safe and forbidden commands,
approval gate, verification). Tools that do not load AGENTS.md automatically
must be given its text explicitly.