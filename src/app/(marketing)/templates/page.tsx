import type { Metadata } from "next";
import Link from "next/link";
import { copy } from "@/lib/copy/id";
import { templates } from "@/templates/registry";
import { CoverThumbnail } from "../cover-thumbnail";

export const metadata: Metadata = { title: copy.catalogue.title };

export default function Catalogue() {
  return (
    <main className="mx-auto max-w-6xl px-6 pb-24">
      <p className="py-5">
        <Link href="/" className="inline-flex min-h-11 items-center font-display text-xl font-bold">
          {copy.brand}
        </Link>
      </p>
      <h1 className="pt-6 text-headline font-bold">{copy.catalogue.title}</h1>
      <p className="mt-3 text-muted">{copy.catalogue.intro}</p>

      <ul className="mt-12 grid gap-16 sm:grid-cols-3 sm:gap-6 lg:gap-10">
        {Object.values(templates).map((template) => (
          <li key={template.id} className="relative mx-auto w-full max-w-xs sm:max-w-none">
            <CoverThumbnail template={template} />
            <h2 className="mt-5 text-title font-bold">{template.name}</h2>
            <p className="mt-1 text-muted">{template.tagline}</p>
            {/* Stretched over the card: the cover has a link of its own, so it can't be nested inside one. */}
            <Link
              href={`/templates/${template.id}`}
              aria-label={`${copy.catalogue.demo} ${template.name}`}
              className="mt-2 inline-flex min-h-11 items-center font-semibold text-pandan underline-offset-4 after:absolute after:inset-0 after:z-10 hover:underline"
            >
              {copy.catalogue.demo}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
