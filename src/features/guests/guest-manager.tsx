"use client";

import { unstable_rethrow } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { TextField } from "@/components/ui/field";
import { SaveBar } from "@/features/wedding/save-bar";
import { useSave } from "@/features/wedding/use-save";
import { copy } from "@/lib/copy/id";
import { DEFAULT_GUEST_PAX, MAX_GUEST_PAX, maxLength } from "@/lib/validation/limits";
import type { ActionResult } from "@/templates/types";
import { addGuests, removeGuest, saveGuest } from "./actions";

export type Guest = { id: string; name: string; slug: string; maxPax: number };

type Props = {
  /** Newest first, so what was just added is in view. */
  guests: Guest[];
  /** Signs the WhatsApp message. */
  couple: string;
  published: boolean;
};

export function GuestManager({ guests, couple, published }: Props) {
  const [editing, setEditing] = useState<string | null>(null);
  const [removing, setRemoving] = useState<Guest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function remove(guest: Guest) {
    setError(null);
    startTransition(async () => {
      try {
        const result = await removeGuest(guest.id);
        if (!result.ok) setError(result.message);
      } catch (cause) {
        unstable_rethrow(cause);
        setError(copy.wedding.saveFailed);
      }
      setRemoving(null);
    });
  }

  return (
    <div>
      {!published && <p className="mb-6 text-sm text-muted">{copy.guests.draft}</p>}
      <QuickAdd />

      {error && (
        <p role="alert" className="mt-4 font-medium text-danger">
          {error}
        </p>
      )}

      <div className="mt-10">
        {guests.length === 0 ? (
          <EmptyState title={copy.guests.emptyTitle} description={copy.guests.emptyBody} />
        ) : (
          <>
            <h2 className="mb-3 text-xl font-semibold">{copy.guests.count(guests.length)}</h2>
            <ul className="border-t border-line">
              {guests.map((guest) => (
                <li key={guest.id} className="border-b border-line py-4">
                  {editing === guest.id ? (
                    <EditForm guest={guest} published={published} onClose={() => setEditing(null)} />
                  ) : (
                    <>
                      <p className="font-semibold break-words">{guest.name}</p>
                      <p className="text-sm text-muted">{copy.guests.pax(guest.maxPax)}</p>
                      <a
                        href={`/invite/${guest.slug}`}
                        target="_blank"
                        className="text-sm break-all text-muted underline underline-offset-4"
                      >
                        /invite/{guest.slug}
                      </a>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <CopyLink slug={guest.slug} name={guest.name} />
                        <Button
                          variant="secondary"
                          // A link sent before publishing would only say the invitation isn't open.
                          disabled={!published}
                          aria-label={`${copy.guests.whatsapp} ${guest.name}`}
                          onClick={() => shareOnWhatsApp(guest, couple)}
                        >
                          {copy.guests.whatsapp}
                        </Button>
                        <Button
                          variant="quiet"
                          disabled={editing !== null}
                          aria-label={`${copy.guests.edit} ${guest.name}`}
                          onClick={() => setEditing(guest.id)}
                        >
                          {copy.guests.edit}
                        </Button>
                        <Button
                          variant="quiet"
                          className="text-danger!"
                          disabled={pending}
                          aria-label={`${copy.guests.remove} ${guest.name}`}
                          onClick={() => setRemoving(guest)}
                        >
                          {copy.guests.remove}
                        </Button>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <Dialog
        open={removing !== null}
        onClose={() => setRemoving(null)}
        title={copy.guests.removeTitle(removing?.name ?? "")}
        actions={
          <>
            <Button variant="secondary" onClick={() => setRemoving(null)}>
              {copy.common.cancel}
            </Button>
            <Button
              variant="danger"
              pending={pending}
              pendingLabel={copy.guests.removing}
              onClick={() => removing && remove(removing)}
            >
              {copy.guests.remove}
            </Button>
          </>
        }
      >
        <p>{copy.guests.removeBody(removing?.name ?? "")}</p>
      </Dialog>
    </div>
  );
}

/** No number is stored: WhatsApp asks who to send it to. */
function shareOnWhatsApp(guest: Guest, couple: string) {
  const url = `${window.location.origin}/invite/${guest.slug}`;
  const text = copy.guests.message(guest.name, couple, url);
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
}

function PaxSelect({ value, onChange }: { value: number; onChange?: (value: number) => void }) {
  return (
    <label className="grid gap-1.5">
      <span className="text-sm font-semibold">{copy.guests.maxPax}</span>
      <select
        name="maxPax"
        {...(onChange
          ? { value, onChange: (e) => onChange(Number(e.target.value)) }
          : { defaultValue: value })}
        className="min-h-11 rounded-control border border-control bg-surface px-3 text-base"
      >
        {Array.from({ length: MAX_GUEST_PAX }, (_, i) => (
          <option key={i + 1} value={i + 1}>
            {i + 1}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Stays focused, so names can be typed one after another. */
function QuickAdd() {
  const [name, setName] = useState("");
  const [maxPax, setMaxPax] = useState(DEFAULT_GUEST_PAX);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const input = useRef<HTMLInputElement>(null);

  function add(names: string[], typed: string) {
    setResult(null);
    startTransition(async () => {
      let outcome: ActionResult;
      try {
        outcome = await addGuests(names, maxPax);
      } catch (cause) {
        unstable_rethrow(cause);
        outcome = { ok: false, message: copy.wedding.saveFailed };
      }
      // Give the name back, unless the next one is already being typed.
      if (!outcome.ok && typed) setName((current) => current || typed);
      setResult({ ok: outcome.ok, message: outcome.ok ? copy.guests.added(names.length) : outcome.message });
    });
  }

  return (
    <form
      method="post"
      onSubmit={(e) => {
        e.preventDefault();
        const typed = name.trim();
        input.current?.focus();
        if (!typed || pending) return;
        setName("");
        add([typed], typed);
      }}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
        <div className="col-span-2 sm:col-span-1">
          <TextField
            ref={input}
            label={copy.guests.name}
            value={name}
            maxLength={maxLength.name}
            autoComplete="off"
            enterKeyHint="send"
            onChange={(e) => setName(e.target.value)}
            onPaste={(e) => {
              const lines = e.clipboardData
                .getData("text")
                .split(/\r?\n/)
                .map((line) => line.trim())
                .filter(Boolean);
              // One line pastes as usual.
              if (lines.length < 2) return;
              e.preventDefault();
              if (!pending) add(lines, "");
            }}
          />
        </div>
        <PaxSelect value={maxPax} onChange={setMaxPax} />
        <Button type="submit" pending={pending} pendingLabel={copy.guests.adding}>
          {copy.guests.add}
        </Button>
      </div>
      <p className="mt-2 text-sm text-muted">{copy.guests.addHint}</p>
      <p role="status" className={`mt-2 font-medium empty:hidden ${result?.ok === false ? "text-danger" : ""}`}>
        {result?.message}
      </p>
    </form>
  );
}

function CopyLink({ slug, name }: { slug: string; name: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  return (
    <>
      <Button
        variant="secondary"
        aria-label={`${copy.guests.copy} ${name}`}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(`${window.location.origin}/invite/${slug}`);
            setState("copied");
            setTimeout(() => setState("idle"), 2000);
          } catch {
            setState("failed");
          }
        }}
      >
        {state === "copied" ? copy.guests.copied : copy.guests.copy}
      </Button>
      <p role="status" className={state === "failed" ? "order-last w-full text-sm text-danger" : "sr-only"}>
        {state === "copied" ? copy.guests.copied : state === "failed" ? copy.guests.copyFailed : ""}
      </p>
    </>
  );
}

function EditForm({ guest, published, onClose }: { guest: Guest; published: boolean; onClose: () => void }) {
  const { errors, formProps, ...state } = useSave(saveGuest.bind(null, guest.id), onClose);

  return (
    <form {...formProps} className="grid gap-4">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <TextField
          label={copy.guests.name}
          name="name"
          defaultValue={guest.name}
          error={errors.name}
          maxLength={maxLength.name}
          autoComplete="off"
          autoFocus
          required
        />
        <PaxSelect value={guest.maxPax} />
      </div>
      <SaveBar {...state} published={published}>
        <Button variant="secondary" onClick={onClose}>
          {copy.common.cancel}
        </Button>
      </SaveBar>
    </form>
  );
}
