import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { safeNextPath } from "@/lib/auth/redirect";
import { getUser } from "@/lib/auth/session";
import { copy } from "@/lib/copy/id";
import { signInWithGoogle } from "./actions";
import { SubmitButton } from "./submit-button";

export const metadata: Metadata = { title: copy.login.title, robots: { index: false } };

export default async function Login({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const next = safeNextPath(params.next);
  if (await getUser()) redirect(next);

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6 py-12">
      <Link href="/" className="inline-flex min-h-11 items-center self-start font-display text-xl font-bold">
        {copy.brand}
      </Link>
      <h1 className="mt-6 text-headline font-bold">{copy.login.title}</h1>
      <p className="mt-3 text-muted">{copy.login.intro}</p>
      {params.error && (
        <p role="alert" className="mt-4 text-danger">
          {copy.login.failed}
        </p>
      )}
      <form action={signInWithGoogle} className="mt-8">
        <input type="hidden" name="next" value={next} />
        <SubmitButton />
      </form>
    </main>
  );
}
