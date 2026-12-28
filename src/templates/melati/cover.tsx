import Image from "next/image";
import { OpenButton } from "@/invitation-kit/open-button";
import { PauseOffscreen } from "@/invitation-kit/pause-offscreen";
import { copy } from "@/lib/copy/id";
import { formatLongDate } from "@/lib/datetime";
import type { CoverProps } from "../types";
import { Curtain, StrandDefs } from "./ornaments";
import { display, root } from "./theme";
import "./melati.css";

/** Fills whatever box it is given, so it can also serve as a thumbnail. */
export function Cover({ invitation, guest }: CoverProps) {
  const { bride, groom, mainEvent, photos } = invitation;
  const long = Math.max(bride.nickname.length, groom.nickname.length) > 9;
  const size = long ? "text-[clamp(2rem,11cqw,4rem)]" : "text-[clamp(3rem,18cqw,6rem)]";

  return (
    <div data-invitation className={`${root} @container h-full`}>
      <header data-cover className="relative flex h-full flex-col overflow-hidden text-center">
        {photos.cover && (
          <>
            <Image
              src={photos.cover.src}
              alt=""
              fill
              loading="eager"
              sizes="100vw"
              className="object-cover opacity-30"
            />
            <div className="absolute inset-0 bg-linear-to-b from-(--inv-bg)/60 via-(--inv-bg)/40 to-(--inv-bg)" />
          </>
        )}
        <StrandDefs />
        <PauseOffscreen className="absolute inset-0 mx-auto max-w-4xl">
          <Curtain side="left" />
          <Curtain side="right" />
        </PauseOffscreen>

        <div className="relative mx-auto flex w-full max-w-[35rem] flex-1 flex-col justify-end px-6 pt-24 pb-10">
          <div className="m-names">
            <p className="text-xl text-(--inv-accent)">{copy.invitation.wedding}</p>
            <h1 className={`${size} mt-3 leading-[0.98] break-words`}>
              {bride.nickname}
              <span className="block text-[0.5em] leading-[1.4] text-(--inv-accent)">&amp;</span>
              {groom.nickname}
            </h1>
            {mainEvent && <p className="mt-4">{formatLongDate(mainEvent.startsAt, mainEvent.timezone)}</p>}
          </div>

          <div className="mt-12">
            <p className="text-base text-(--inv-accent)">{copy.invitation.to}</p>
            <p className={`${display} mt-1 text-2xl break-words`}>{guest.name}</p>
            <OpenButton
              target="isi"
              delay={800}
              className="mt-6 inline-flex min-h-12 items-center rounded-full border border-(--inv-accent) px-8 transition duration-[120ms] hover:bg-(--inv-accent) hover:text-(--inv-bg) active:scale-[0.98]"
            >
              {copy.invitation.open}
            </OpenButton>
          </div>
        </div>
      </header>
    </div>
  );
}
