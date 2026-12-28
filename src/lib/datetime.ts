import type { TimeZone } from "@/templates/types";

// Indonesian zones have fixed offsets and these standard labels.
const zoneLabels: Record<TimeZone, string> = {
  "Asia/Jakarta": "WIB",
  "Asia/Makassar": "WITA",
  "Asia/Jayapura": "WIT",
};

function format(ms: number, timeZone: TimeZone, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("id-ID", { timeZone, ...options }).format(ms);
}

/** "Sabtu, 12 Juni 2027" */
export function formatLongDate(ms: number, timeZone: TimeZone) {
  return format(ms, timeZone, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

export function dateParts(ms: number, timeZone: TimeZone) {
  return {
    weekday: format(ms, timeZone, { weekday: "long" }),
    day: format(ms, timeZone, { day: "numeric" }),
    month: format(ms, timeZone, { month: "long" }),
    year: format(ms, timeZone, { year: "numeric" }),
  };
}

/** "09.00" */
function formatClock(ms: number, timeZone: TimeZone) {
  return format(ms, timeZone, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
}

/** "09.00–11.00 WIB" */
export function formatTimeRange(startsAt: number, endsAt: number | null, timeZone: TimeZone) {
  const start = formatClock(startsAt, timeZone);
  const range = endsAt ? `${start}–${formatClock(endsAt, timeZone)}` : start;
  return `${range} ${zoneLabels[timeZone]}`;
}

/** Calendar day in the given zone, for "is it today" checks. */
export function dayKey(ms: number, timeZone: TimeZone) {
  return format(ms, timeZone, { year: "numeric", month: "2-digit", day: "2-digit" });
}
