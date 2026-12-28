"use client";

import { useSyncExternalStore } from "react";
import { copy } from "@/lib/copy/id";
import { dayKey } from "@/lib/datetime";
import type { TimeZone } from "@/templates/types";

function every(ms: number) {
  return (onChange: () => void) => {
    const timer = setInterval(onChange, ms);
    return () => clearInterval(timer);
  };
}
const slow = every(15_000);
const fast = every(1000);
const currentMinute = () => Math.floor(Date.now() / 60_000) * 60;
const currentSecond = () => Math.floor(Date.now() / 1000);
const onServer = () => null;

type Props = {
  events: { startsAt: number; timezone: TimeZone }[];
  /** "days" shows only days until the last 24 hours. */
  precision?: "minutes" | "seconds" | "days";
  className?: string;
};

/** Counts down to the next event. Time is read on the client only. */
export function Countdown({ events, precision = "minutes", className = "" }: Props) {
  const seconds = precision === "seconds";
  const time = useSyncExternalStore(
    seconds ? fast : slow,
    seconds ? currentSecond : currentMinute,
    onServer,
  );
  // Keep the line's height before the time is known, so nothing shifts.
  if (time === null) return <p className={`min-h-[1lh] ${className}`} />;

  const now = time * 1000;
  if (events.some((e) => dayKey(e.startsAt, e.timezone) === dayKey(now, e.timezone))) {
    return <p className={className}>{copy.invitation.today}</p>;
  }
  const upcoming = events.map((e) => e.startsAt).filter((start) => start > now);
  if (upcoming.length === 0) return <p className={className}>{copy.invitation.past}</p>;

  const left = Math.floor((Math.min(...upcoming) - now) / 1000);
  let units: [number, string][] = [
    [Math.floor(left / 86_400), copy.invitation.days],
    [Math.floor((left % 86_400) / 3600), copy.invitation.hours],
    [Math.floor((left % 3600) / 60), copy.invitation.minutes],
  ];
  if (seconds) units.push([left % 60, copy.invitation.seconds]);
  if (precision === "days" && left >= 86_400) units = units.slice(0, 1);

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
