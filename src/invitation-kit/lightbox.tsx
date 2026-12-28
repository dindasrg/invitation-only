"use client";

import { useRef } from "react";
import Image from "next/image";
import { copy } from "@/lib/copy/id";
import type { PhotoView } from "@/templates/types";

type Props = { photos: PhotoView[]; className?: string; children: React.ReactNode };

/** Opens a full-screen viewer when a child with data-lightbox-index is activated. */
export function Lightbox({ photos, className, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLDivElement>(null);

  function show(index: number) {
    dialog.current?.showModal();
    const el = track.current;
    if (el) el.scrollTo({ left: index * el.clientWidth, behavior: "instant" });
  }

  function step(direction: 1 | -1) {
    const el = track.current;
    el?.scrollBy({ left: direction * el.clientWidth }); // smoothness comes from CSS
  }

  const control =
    "grid size-11 place-items-center rounded-full bg-black/55 text-2xl text-white hover:bg-black/80";

  return (
    <div
      className={className}
      onClick={(e) => {
        const trigger = (e.target as Element).closest<HTMLElement>("[data-lightbox-index]");
        if (trigger) show(Number(trigger.dataset.lightboxIndex));
      }}
    >
      {children}
      <dialog
        ref={dialog}
        aria-label={copy.invitation.photoViewer}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        className="m-0 h-dvh max-h-none w-screen max-w-none scale-95 bg-black p-0 opacity-0 transition-[opacity,scale,overlay,display] transition-discrete duration-[250ms] open:scale-100 open:opacity-100 starting:open:scale-95 starting:open:opacity-0"
      >
        <div
          ref={track}
          className="flex h-full snap-x snap-mandatory overflow-x-auto motion-safe:scroll-smooth"
        >
          {photos.map((photo) => (
            <figure key={photo.id} className="relative h-full w-full shrink-0 snap-center">
              <Image src={photo.src} alt={photo.alt} fill sizes="100vw" className="object-contain" />
            </figure>
          ))}
        </div>
        <button
          type="button"
          autoFocus
          aria-label={copy.common.close}
          onClick={() => dialog.current?.close()}
          className={`${control} absolute top-4 right-4`}
        >
          ×
        </button>
        {photos.length > 1 && (
          <div className="absolute inset-x-0 bottom-6 flex justify-center gap-6">
            <button type="button" aria-label={copy.invitation.previous} onClick={() => step(-1)} className={control}>
              ‹
            </button>
            <button type="button" aria-label={copy.invitation.next} onClick={() => step(1)} className={control}>
              ›
            </button>
          </div>
        )}
      </dialog>
    </div>
  );
}
