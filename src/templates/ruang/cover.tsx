import Image from "next/image";
import { OpenButton } from "@/invitation-kit/open-button";
import { copy } from "@/lib/copy/id";
import { formatLongDate } from "@/lib/datetime";
import type { CoverProps } from "../types";
import { display, root } from "./theme";
import "./ruang.css";

/** Fills whatever box it is given, so it can also serve as a thumbnail. */
export function Cover({ invitation, guest }: CoverProps) {
  const { bride, groom, mainEvent, photos } = invitation;
  const photo = photos.cover;
  // Shrink long nicknames so they stay on one line.
  const longest = Math.max(bride.nickname.length, groom.nickname.length, 4);
  const size = { fontSize: `min(${(108 / longest).toFixed(1)}cqw, ${photo ? "8rem" : "11rem"}, 16cqh)` };

  return (
    <div data-invitation className={`${root} h-full [container-type:size]`}>
      <header data-cover className="h-full overflow-hidden">
        <div
          className={`r-frame relative flex h-full flex-col justify-end ${
            photo ? "bg-[#121212] text-white [--inv-accent:#fff]" : "bg-(--inv-mark)"
          }`}
        >
          {photo && (
            <>
              <Image src={photo.src} alt="" fill loading="eager" sizes="100vw" className="object-cover" />
              <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/60 via-45% to-transparent to-75%" />
            </>
          )}

          <div className="relative mx-auto w-full max-w-6xl px-5 pb-8">
            <p className="text-xl italic">{copy.invitation.wedding}</p>
            <h1 className={`${display} mt-2 leading-[0.95] font-semibold break-words`} style={size}>
              {bride.nickname}
              <span className="block font-(family-name:--inv-body) text-[0.6em] leading-[1.1] font-normal italic">&amp;</span>
              {groom.nickname}
            </h1>
            {mainEvent && <p className="mt-4">{formatLongDate(mainEvent.startsAt, mainEvent.timezone)}</p>}

            <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-current pt-4">
              <div className="min-w-0">
                <p className="text-base italic">{copy.invitation.to}</p>
                <p className="text-2xl break-words">{guest.name}</p>
              </div>
              <OpenButton
                target="isi"
                delay={800}
                className={`inline-flex min-h-12 items-center px-6 font-semibold transition duration-[120ms] active:scale-[0.98] ${
                  photo ? "bg-(--inv-mark) text-[#121212]" : "bg-[#121212] text-white"
                }`}
              >
                {copy.invitation.open}
              </OpenButton>
            </div>
          </div>
        </div>
      </header>
    </div>
  );
}
