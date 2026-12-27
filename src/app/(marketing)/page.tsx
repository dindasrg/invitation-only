import { copy } from "@/lib/copy/id";

// Placeholder. The landing page is built in Phase 2.
export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col justify-center px-6 py-16">
      <h1 className="text-headline font-bold sm:text-display">{copy.home.heading}</h1>
      <p className="mt-4 text-xl text-muted">{copy.home.soon}</p>
    </main>
  );
}
