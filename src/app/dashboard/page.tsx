import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/session";
import { copy } from "@/lib/copy/id";
import { signOut } from "./actions";

export const metadata: Metadata = { title: copy.dashboard.title, robots: { index: false } };

// Placeholder that proves sign-in works. The checklist and editors arrive in Phase 4.
export default async function Dashboard() {
  const user = await requireUser();

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-headline font-bold">{copy.dashboard.title}</h1>
      <p className="mt-3 text-muted">{copy.dashboard.signedInAs(user.email)}</p>
      <form action={signOut} className="mt-8">
        <Button type="submit" variant="secondary">
          {copy.dashboard.signOut}
        </Button>
      </form>
    </main>
  );
}
