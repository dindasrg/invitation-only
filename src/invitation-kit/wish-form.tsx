"use client";

import { useState, useTransition } from "react";
import { copy } from "@/lib/copy/id";
import { maxLength } from "@/lib/validation/limits";
import type { GuestActions, WishView } from "@/templates/types";

const limit = maxLength.wish;

type Props = { initial: WishView | null; action: GuestActions["wish"] | null };

export function WishForm({ initial, action }: Props) {
  const [message, setMessage] = useState(initial?.message ?? "");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="grid gap-3 text-left"
      onSubmit={(e) => {
        e.preventDefault();
        if (!action || !message.trim()) return;
        setFeedback(null);
        startTransition(async () => {
          try {
            const result = await action({ message: message.trim() });
            setFeedback(result.ok ? copy.invitation.wishSent : result.message);
          } catch {
            setFeedback(copy.invitation.failed);
          }
        });
      }}
    >
      <label className="grid gap-2 text-lg">
        {copy.invitation.wishLabel}
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={limit}
          rows={4}
          required
          className="w-full rounded-(--inv-radius) border border-(--inv-line) bg-transparent p-3"
        />
      </label>
      <p className="text-right text-sm opacity-75">
        {message.length}/{limit}
      </p>
      <p role="status" className="empty:hidden">
        {feedback}
      </p>
      <button
        type="submit"
        disabled={!action || !message.trim() || pending}
        className="min-h-12 rounded-(--inv-radius) border border-(--inv-ink) px-5 text-lg font-bold transition duration-[120ms] active:scale-[0.98] disabled:opacity-55"
      >
        {pending ? copy.common.saving : copy.invitation.wishSend}
      </button>
      {!action && <p className="text-center text-base opacity-80">{copy.invitation.previewNote}</p>}
    </form>
  );
}
