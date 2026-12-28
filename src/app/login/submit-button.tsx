"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { copy } from "@/lib/copy/id";

export function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" pending={pending} pendingLabel={copy.login.opening} className="w-full">
      {copy.login.google}
    </Button>
  );
}
