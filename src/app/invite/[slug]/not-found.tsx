import { copy } from "@/lib/copy/id";

export default function InvitationNotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6">
      <h1 className="text-title font-bold">{copy.invite.notFoundTitle}</h1>
      <p className="mt-2 text-muted">{copy.invite.notFoundBody}</p>
    </main>
  );
}
