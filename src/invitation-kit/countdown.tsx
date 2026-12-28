"use client";

import { useSyncExternalStore } from "react";
import { copy } from "@/lib/copy/id";
import { dayKey } from "@/lib/datetime";
import type { TimeZone } from "@/templates/types";

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 15_000);
  return () => clearInterval(timer);
}
const currentMinute = () => Math.floor(Date.now() / 60_000);
const onServer = () => null;

type Props = { events: { startsAt: number; timezone: TimeZone }[]; className?: string };

/** Counts down to the next event. Time is read on the client only. */
export function Countdown({ events, className = "" }: Props) {
  const minute = useSyncExternalStore(subscribe, currentMinute, onServer);
  // Keep the line's height before the time is known, so nothing shifts.
  if (minute === null) return <p className={`min-h-[1lh] ${className}`} />;

  const now = minute * 60_000;
  if (events.some((e) => dayKey(e.startsAt, e.timezone) === dayKey(now, e.timezone))) {
    return <p className={className}>{copy.invitation.today}</p>;
  }
  const upcoming = events.map((e) => e.startsAt).filter((start) => start > now);
  if (upcoming.length === 0) return <p className={className}>{copy.invitation.past}</p>;

  const left = Math.floor((Math.min(...upcoming) - now) / 60_000);
  const units = [
    [Math.floor(left / 1440), copy.invitation.days],
    [Math.floor((left % 1440) / 60), copy.invitation.hours],
    [left % 60, copy.invitation.minutes],
  ] as const;

  return (
    <p className={`flex min-h-[1lh] flex-wrap justify-center gap-x-4 ${className}`}>
      {units.map(([value, unit]) => (
        <span key={unit} data-unit>
          <b className="font-bold tabular-nums">{value}</b> <small>{unit}</small>
        </span>
      ))}
    </p>
  );
}
