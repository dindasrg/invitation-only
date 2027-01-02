"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { copy } from "@/lib/copy/id";
import { publishWedding } from "./actions";

type Props = { published: boolean; ready: boolean; children: React.ReactNode };

export function PublishControl({ published, ready, children }: Props) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function run(next: boolean) {
    setError(null);
    startTransition(async () => {
      try {
        const result = await publishWedding(next);
        if (!result.ok) setError(result.message);
      } catch {
        setError(copy.wedding.saveFailed);
      }
      setConfirming(false);
    });
  }

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-3">
        {!published && (
          <Button
            variant={ready ? "primary" : "secondary"}
            disabled={!ready}
            pending={pending}
            pendingLabel={copy.publish.publishing}
            onClick={() => run(true)}
          >
            {copy.publish.publish}
          </Button>
        )}
        {children}
        {published && (
          <Button variant="quiet" onClick={() => setConfirming(true)}>
            {copy.publish.unpublish}
          </Button>
        )}
      </div>
      {!published && !ready && <p className="mt-2 text-sm text-muted">{copy.publish.needsEvent}</p>}
      {error && (
        <p role="alert" className="mt-2 font-medium text-danger">
          {error}
        </p>
      )}

      <Dialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title={copy.publish.unpublishTitle}
        actions={
          <>
            <Button variant="secondary" onClick={() => setConfirming(false)}>
              {copy.common.cancel}
            </Button>
            <Button
              variant="danger"
              pending={pending}
              pendingLabel={copy.publish.unpublishing}
              onClick={() => run(false)}
            >
              {copy.publish.unpublish}
            </Button>
          </>
        }
      >
        <p>{copy.publish.unpublishBody}</p>
      </Dialog>
    </div>
  );
}
