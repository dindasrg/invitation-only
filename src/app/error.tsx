"use client";

import { Button } from "@/components/ui/button";
import { copy } from "@/lib/copy/id";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6">
      <h1 className="text-title font-bold">{copy.error.title}</h1>
      <p className="mt-2 text-muted">{copy.error.body}</p>
      <Button onClick={() => retry()} className="mt-6 self-start">
        {copy.common.retry}
      </Button>
    </main>
  );
}
