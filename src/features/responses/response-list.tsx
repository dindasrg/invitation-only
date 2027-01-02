"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { copy } from "@/lib/copy/id";
import type { ActionResult } from "@/templates/types";
import { clearRsvp, hideWish, removeWish } from "./actions";

export type Response = {
  guestId: string;
  name: string;
  rsvpStatus: "attending" | "declined" | null;
  pax: number | null;
  wish: string | null;
  wishHidden: boolean | null;
};

type Confirm = { kind: "wish" | "rsvp"; response: Response };

export function ResponseList({ responses }: { responses: Response[] }) {
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function run(action: () => Promise<ActionResult>) {
    setError(null);
    startTransition(async () => {
      try {
        const result = await action();
        if (!result.ok) setError(result.message);
      } catch (cause) {
        unstable_rethrow(cause);
        setError(copy.wedding.saveFailed);
      }
      setConfirm(null);
    });
  }

  const name = confirm?.response.name ?? "";
  const text = copy.responses[confirm?.kind === "rsvp" ? "reset" : "remove"];

  return (
    <>
      {error && (
        <p role="alert" className="mb-4 font-medium text-danger">
          {error}
        </p>
      )}
      <ul className="border-t border-line">
        {responses.map((response) => (
          <li key={response.guestId} className="border-b border-line py-4">
            <p className="font-semibold break-words">{response.name}</p>
            <p className="text-sm text-muted">
              {response.rsvpStatus === "attending"
                ? copy.responses.attendingPax(response.pax ?? 0)
                : response.rsvpStatus === "declined"
                  ? copy.responses.declined
                  : copy.responses.waiting}
            </p>
            {response.wish !== null && (
              <>
                <p className={`mt-2 break-words whitespace-pre-line ${response.wishHidden ? "text-muted" : ""}`}>
                  {response.wish}
                </p>
                {response.wishHidden && <p className="text-sm font-semibold">{copy.responses.hidden}</p>}
              </>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {response.wish !== null && (
                <>
                  <Button
                    variant="secondary"
                    disabled={pending}
                    aria-label={`${response.wishHidden ? copy.responses.show : copy.responses.hide} ${response.name}`}
                    onClick={() => run(() => hideWish(response.guestId, !response.wishHidden))}
                  >
                    {response.wishHidden ? copy.responses.show : copy.responses.hide}
                  </Button>
                  <Button
                    variant="quiet"
                    className="text-danger!"
                    disabled={pending}
                    aria-label={`${copy.responses.remove.action} ${response.name}`}
                    onClick={() => setConfirm({ kind: "wish", response })}
                  >
                    {copy.responses.remove.action}
                  </Button>
                </>
              )}
              {response.rsvpStatus !== null && (
                <Button
                  variant="quiet"
                  disabled={pending}
                  aria-label={`${copy.responses.reset.action} ${response.name}`}
                  onClick={() => setConfirm({ kind: "rsvp", response })}
                >
                  {copy.responses.reset.action}
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>

      <Dialog
        open={confirm !== null}
        onClose={() => setConfirm(null)}
        title={text.title(name)}
        actions={
          <>
            <Button variant="secondary" onClick={() => setConfirm(null)}>
              {copy.common.cancel}
            </Button>
            <Button
              variant="danger"
              pending={pending}
              pendingLabel={text.pending}
              onClick={() => {
                if (!confirm) return;
                const { kind, response } = confirm;
                run(() => (kind === "wish" ? removeWish : clearRsvp)(response.guestId));
              }}
            >
              {text.action}
            </Button>
          </>
        }
      >
        <p>{text.body}</p>
      </Dialog>
    </>
  );
}
