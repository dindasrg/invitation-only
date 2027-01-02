import type { TimeZone } from "@/templates/types";

// Indonesian zones have fixed offsets and these standard labels.
export const zoneLabels: Record<TimeZone, string> = {
  "Asia/Jakarta": "WIB",
  "Asia/Makassar": "WITA",
  "Asia/Jayapura": "WIT",
};

const zoneOffsets: Record<TimeZone, number> = {
  "Asia/Jakarta": 7,
  "Asia/Makassar": 8,
  "Asia/Jayapura": 9,
};

/** "2027-06-12" and "09:00" as a couple types them, to UTC ms. */
export function zonedToUtc(date: string, time: string, timeZone: TimeZone) {
  return Date.parse(`${date}T${time}:00+0${zoneOffsets[timeZone]}:00`);
}

/** The reverse, in the shape date and time inputs expect. */
export function utcToZoned(ms: number, timeZone: TimeZone) {
  const local = new Date(ms + zoneOffsets[timeZone] * 3_600_000).toISOString();
  return { date: local.slice(0, 10), time: local.slice(11, 16) };
}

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

/** RSVP closes once the day of the last event is over, in that event's zone. */
export function rsvpClosed(events: { startsAt: number; timezone: TimeZone }[], now = Date.now()) {
  if (events.length === 0) return false;
  const last = events.reduce((a, b) => (b.startsAt > a.startsAt ? b : a));
  return utcToZoned(now, last.timezone).date > utcToZoned(last.startsAt, last.timezone).date;
}
