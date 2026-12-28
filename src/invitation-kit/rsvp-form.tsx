"use client";

import { useState, useTransition } from "react";
import { copy } from "@/lib/copy/id";
import type { GuestActions, RsvpView } from "@/templates/types";

type Props = { maxPax: number; initial: RsvpView | null; action: GuestActions["rsvp"] | null };

const choice =
  "flex min-h-12 cursor-pointer items-center justify-center rounded-(--inv-radius) border border-(--inv-line) px-4 text-lg " +
  "transition duration-[120ms] active:scale-[0.98] has-checked:border-(--inv-accent) has-checked:bg-(--inv-accent) has-checked:text-(--inv-bg) " +
  "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--inv-accent)";

const submit =
  "min-h-12 w-full rounded-(--inv-radius) bg-(--inv-ink) px-5 text-lg font-bold text-(--inv-bg) " +
  "transition duration-[120ms] active:scale-[0.98] disabled:opacity-55";

export function RsvpForm({ maxPax, initial, action }: Props) {
  const [saved, setSaved] = useState(initial);
  const [editing, setEditing] = useState(!initial);
  const [status, setStatus] = useState(initial?.status ?? null);
  const [pax, setPax] = useState(initial?.pax || 1);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (saved && !editing) {
    return (
      <div role="status" className="transition-opacity duration-[400ms] starting:opacity-0">
        <svg viewBox="0 0 48 48" aria-hidden className="mx-auto size-12 text-(--inv-accent)">
          <path
            d="M10 25l9 9 19-20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            pathLength="1"
            className="[stroke-dasharray:1] transition-[stroke-dashoffset] duration-700 starting:[stroke-dashoffset:1]"
          />
        </svg>
        <p className="mt-3 text-xl">
          {saved.status === "attending"
            ? copy.invitation.rsvpThanksAttending(saved.pax)
            : copy.invitation.rsvpThanksDeclined}
        </p>
        <button type="button" onClick={() => setEditing(true)} className="mt-3 min-h-11 underline underline-offset-4">
          {copy.invitation.rsvpChange}
        </button>
      </div>
    );
  }

  return (
    <form
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (!action || !status) return;
        const input: RsvpView = { status, pax: status === "attending" ? pax : 0 };
        setError(null);
        startTransition(async () => {
          try {
            const result = await action(input);
            if (!result.ok) return setError(result.message);
            setSaved(input);
            setEditing(false);
          } catch {
            setError(copy.invitation.failed);
          }
        });
      }}
    >
      <fieldset>
        <legend className="mb-3 w-full text-lg">{copy.invitation.rsvpQuestion}</legend>
        <div className="grid grid-cols-2 gap-3">
          {(["attending", "declined"] as const).map((value) => (
            <label key={value} className={choice}>
              <input
                type="radio"
                name="status"
                value={value}
                required
                checked={status === value}
                onChange={() => setStatus(value)}
                className="sr-only"
              />
              {value === "attending" ? copy.invitation.attending : copy.invitation.declined}
            </label>
          ))}
        </div>
      </fieldset>

      {status === "attending" && maxPax > 1 && (
        <label className="grid gap-2 text-lg">
          {copy.invitation.pax}
          <select
            value={pax}
            onChange={(e) => setPax(Number(e.target.value))}
            className="min-h-12 rounded-(--inv-radius) border border-(--inv-line) bg-(--inv-bg) px-3 text-center"
          >
            {Array.from({ length: maxPax }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {i + 1}
              </option>
            ))}
          </select>
        </label>
      )}

      {error && (
        <p role="alert" className="font-bold">
          {error}
        </p>
      )}
      <button type="submit" disabled={!action || !status || pending} className={submit}>
        {pending ? copy.common.saving : copy.invitation.rsvpSend}
      </button>
      {!action && <p className="text-base opacity-80">{copy.invitation.previewNote}</p>}
    </form>
  );
}
