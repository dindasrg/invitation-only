"use client";

import { unstable_rethrow } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { copy } from "@/lib/copy/id";
import type { ActionResult } from "@/templates/types";

/**
 * Runs a save action for a form. Submitted by hand rather than through
 * `action=`, which would empty the fields even when the save fails.
 */
export function useSave(action: (form: FormData) => Promise<ActionResult>, onSaved?: () => void) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);
  const [dirty, setDirty] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  // Counts edits, so typing during a save isn't reported as saved.
  const edits = useRef(0);

  useUnsavedWarning(dirty);

  useEffect(() => {
    if (result && !result.ok) {
      formRef.current?.querySelector<HTMLElement>("[aria-invalid]")?.focus();
    }
  }, [result]);

  return {
    pending,
    saved: result?.ok === true && !dirty,
    message: result && !result.ok ? result.message : null,
    errors: (result && !result.ok && result.fieldErrors) || {},
    formProps: {
      ref: formRef,
      // If JavaScript hasn't loaded, this keeps what was typed out of the address bar.
      method: "post",
      noValidate: true,
      onInput: () => {
        edits.current += 1;
        setDirty(true);
      },
      onSubmit: (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const sent = edits.current;
        startTransition(async () => {
          try {
            const next = await action(data);
            setResult(next);
            if (next?.ok) {
              if (edits.current === sent) setDirty(false);
              onSaved?.();
            }
          } catch (error) {
            unstable_rethrow(error); // redirects, such as to the sign-in page
            setResult({ ok: false, message: copy.wedding.saveFailed });
          }
        });
      },
    },
  };
}

/** Asks before unsaved typing is lost by closing the tab or following a link. */
export function useUnsavedWarning(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const onUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest("a[href]");
      if (!link || link.getAttribute("target") === "_blank") return;
      if (!window.confirm(copy.wedding.leave)) event.preventDefault();
    };
    window.addEventListener("beforeunload", onUnload);
    // Capture phase: runs before the router sees the click.
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [active]);
}
