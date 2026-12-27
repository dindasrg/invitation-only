import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { copy } from "@/lib/copy/id";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6">
      <h1 className="text-title font-bold">{copy.notFound.title}</h1>
      <p className="mt-2 text-muted">{copy.notFound.body}</p>
      <Link href="/" className={buttonClass("secondary", "mt-6 self-start")}>
        {copy.common.backHome}
      </Link>
    </main>
  );
}
