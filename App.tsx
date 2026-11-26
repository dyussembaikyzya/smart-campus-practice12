import { useState, useEffect, useRef } from "react";
import {
  Clock,
  Lock,
  CheckCircle2,
  XCircle,
  Calendar,
  Sparkles,
} from "lucide-react";
import { checkAvailability, type Booking } from "@/canBook";
import { formatTime } from "@/time";
import { toRequest } from "@/request";
import {
  explainAvailability,
  explanationFooter,
  type ExplainResult,
  type MockMode,
} from "@/explain";

// Fictional, hard-coded data per spec
const NOW = 540; // 09:00
const INITIAL_BOOKINGS: Booking[] = [[600, 660]]; // 10:00–11:00

function App() {
  const [startTime, setStartTime] = useState("09:30");
  // Practice #12 shared contract: start time + duration (minutes)
  const [duration, setDuration] = useState("60");
  const [blocked, setBlocked] = useState(false);
  const bookings = INITIAL_BOOKINGS;
  const [explanation, setExplanation] = useState<ExplainResult | null>(null);
  const [mode, setMode] = useState<MockMode>("ok");
  const [loadingExplanation, setLoadingExplanation] = useState(false);
  const requestRef = useRef(0);

  // Clear the explanation whenever the inputs, the blocked checkbox
  // or the mock mode change. Bumping the id makes any late in-flight
  // response get ignored.
  useEffect(() => {
    requestRef.current += 1;
    setExplanation(null);
    setLoadingExplanation(false);
  }, [startTime, duration, blocked, mode]);

  const handleExplain = async () => {
    const requestId = requestRef.current;
    setLoadingExplanation(true);
    const res = await explainAvailability(
      {
        roomLabel: "A-101",
        start: startTime,
        end: formatTime(end),
        isAvailable: result.available,
        reasonCode: result.reasonCode,
      },
      mode
    );
    // Ignore a late response if the inputs, blocked checkbox or mode
    // changed while it was loading.
    if (requestId !== requestRef.current) return;
    setExplanation(res);
    setLoadingExplanation(false);
  };

  // Input parsing (src/request.ts) -> rules (src/canBook.ts) -> UI (below)
  const { start, end } = toRequest(startTime, duration);
  const result = checkAvailability(start, end, NOW, blocked, bookings);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-600 shadow-lg shadow-blue-600/30 mb-3">
            <Calendar className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
            Smart Campus Room Availability
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Check whether Room A-101 is free for your slot.
          </p>
        </div>

        {/* Main card */}
        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-200/80 overflow-hidden">
          {/* Current time banner */}
          <div className="bg-slate-800 px-5 py-3 flex items-center gap-2 text-sm text-slate-200">
            <Clock className="w-4 h-4 text-slate-400 shrink-0" />
            <span>
              Current time:{" "}
              <span className="font-semibold text-white">
                {formatTime(NOW)}
              </span>
            </span>
          </div>

          <div className="p-5 space-y-5">
            {/* Time inputs */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="start-time"
                  className="block text-xs font-medium text-slate-500 mb-1.5"
                >
                  Start time
                </label>
                <input
                  id="start-time"
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                />
              </div>
              <div>
                <label
                  htmlFor="duration"
                  className="block text-xs font-medium text-slate-500 mb-1.5"
                >
                  Duration (minutes)
                </label>
                <input
                  id="duration"
                  type="number"
                  min={0}
                  step={1}
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                />
              </div>
            </div>

            <p className="text-xs text-slate-400">Max 120 min allowed</p>

            {/* Blocked toggle */}
            <label className="flex items-center gap-3 p-3 rounded-lg bg-amber-50 border border-amber-200 cursor-pointer select-none transition hover:bg-amber-100/70">
              <input
                type="checkbox"
                checked={blocked}
                onChange={(e) => setBlocked(e.target.checked)}
                className="w-4 h-4 rounded border-amber-300 text-amber-600 focus:ring-amber-500 focus:ring-offset-0"
              />
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                <span className="text-sm font-medium text-amber-800">
                  Room blocked
                </span>
              </div>
            </label>

            {/* Existing bookings */}
            <div>
              <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                Existing bookings
              </h2>
              <ul className="space-y-1.5">
                {bookings.length === 0 ? (
                  <li className="text-sm text-slate-400 italic py-2">
                    No existing bookings.
                  </li>
                ) : (
                  bookings.map((b, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between text-sm bg-slate-50 rounded-lg px-3 py-2 border border-slate-100"
                    >
                      <span className="text-slate-600">
                        {formatTime(b[0])} – {formatTime(b[1])}
                      </span>
                    </li>
                  ))
                )}
              </ul>
            </div>

            {/* Result */}
            <div
              className={`rounded-xl border p-4 transition ${
                result.available
                  ? "bg-green-50 border-green-200"
                  : "bg-red-50 border-red-200"
              }`}
            >
              <div className="flex items-start gap-3">
                {result.available ? (
                  <CheckCircle2 className="w-6 h-6 text-green-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <p
                    className={`font-bold text-lg leading-tight ${
                      result.available ? "text-green-700" : "text-red-700"
                    }`}
                  >
                    {result.available ? "Available" : "Unavailable"}
                  </p>
                  <p
                    className={`text-sm mt-1 ${
                      result.available ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {result.message}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Reason code: {result.reasonCode}
                  </p>
                </div>
              </div>
            </div>

            {/* Explanation feature (Practice #11 exception) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleExplain}
                  disabled={loadingExplanation || !startTime || !duration}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  {loadingExplanation ? "Explaining…" : "Explain availability"}
                </button>
                <label className="flex items-center gap-1.5 text-xs text-slate-500">
                  Mock mode (demo)
                  <select
                    value={mode}
                    onChange={(e) => setMode(e.target.value as MockMode)}
                    className="rounded-md border border-slate-300 px-2 py-1 text-xs text-slate-700"
                  >
                    <option value="ok">ok</option>
                    <option value="timeout">timeout</option>
                    <option value="error">error</option>
                    <option value="no-key">no-key</option>
                    <option value="bad-output">bad-output</option>
                  </select>
                </label>
              </div>
              {explanation && (
                <div
                  aria-live="polite"
                  className={`rounded-xl border p-3 text-sm ${
                    explanation.isFallback
                      ? "bg-slate-50 border-slate-200 text-slate-700"
                      : "bg-blue-50 border-blue-200 text-blue-800"
                  }`}
                >
                  {explanation.isFallback && (
                    <span className="mr-1 font-semibold">
                      Standard explanation:
                    </span>
                  )}
                  {explanation.text}
                  <p className="mt-1.5 text-xs text-slate-400">
                    {explanationFooter(explanation.isFallback)}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 mt-4 px-4">
          This tool only checks availability. It does not create or modify any
          booking.
        </p>

        {/* Spacer so the result panel clears the floating badge on narrow screens */}
        <div className="h-16 sm:h-12" aria-hidden="true" />
      </div>
    </div>
  );
}

export default App;