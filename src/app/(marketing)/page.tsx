import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { copy } from "@/lib/copy/id";
import { templates } from "@/templates/registry";
import { CoverThumbnail } from "./cover-thumbnail";

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-6 pb-24">
      <p className="py-5 font-display text-xl font-bold">{copy.brand}</p>

      <div className="max-w-3xl pt-8 sm:pt-16">
        <h1 className="text-headline font-bold sm:text-display">{copy.home.heading}</h1>
        <p className="mt-5 max-w-xl text-xl text-muted">{copy.home.intro}</p>
        <Link href="/templates" className={buttonClass("primary", "mt-8")}>
          {copy.home.browse}
        </Link>
      </div>

      {/* The hero: the three covers themselves. Swiped on phones, side by side on wider screens. */}
      <ul
        aria-label={copy.home.covers}
        className="-mx-6 mt-14 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto px-6 pb-10 sm:mx-0 sm:grid sm:grid-cols-3 sm:items-start sm:gap-6 sm:overflow-visible sm:px-0"
      >
        {Object.values(templates).map((template, index) => (
          <li
            key={template.id}
            // The name's link is stretched over the card: the cover has a link of its own,
            // so it can't be nested inside one.
            className={`relative w-[72%] shrink-0 snap-start sm:w-auto ${index === 1 ? "sm:mt-16" : ""}`}
          >
            <CoverThumbnail template={template} />
            <Link
              href={`/templates/${template.id}`}
              className="mt-4 block font-display text-xl font-bold after:absolute after:inset-0 after:z-10"
            >
              {template.name}
            </Link>
          </li>
        ))}
      </ul>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-title font-bold">{copy.home.howTitle}</h2>
        <ol className="mt-6">
          {copy.home.steps.map(([title, body]) => (
            <li key={title} className="border-t border-line py-5 sm:grid sm:grid-cols-[14rem_1fr] sm:gap-6">
              <h3 className="text-xl font-bold">{title}</h3>
              <p className="mt-1 text-muted sm:mt-0">{body}</p>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
