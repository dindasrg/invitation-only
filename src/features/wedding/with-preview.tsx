import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { copy } from "@/lib/copy/id";

/** The form, with the live invitation beside it on wide screens and linked on phones. */
export function WithPreview({ version, children }: { version: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_390px]">
      <div className="max-w-xl">
        {children}
        <p className="mt-8 xl:hidden">
          <Link href="/preview" target="_blank" className={buttonClass("secondary")}>
            {copy.wedding.preview}
          </Link>
        </p>
      </div>
      {/* Lazy: not fetched while hidden on smaller screens. */}
      <iframe
        key={version}
        src="/preview"
        title={copy.wedding.previewTitle}
        loading="lazy"
        className="sticky top-6 hidden h-[calc(100dvh-3rem)] w-full border-0 shadow-raised xl:block"
      />
    </div>
  );
}
