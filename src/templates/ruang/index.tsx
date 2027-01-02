import { ViewTransition } from "react";
import { RsvpForm } from "@/invitation-kit/rsvp-form";
import { SectionNav } from "@/invitation-kit/section-nav";
import { WishForm } from "@/invitation-kit/wish-form";
import { WishList } from "@/invitation-kit/wish-list";
import { copy } from "@/lib/copy/id";
import type { TemplateProps } from "../types";
import { Cover } from "./cover";
import { Couple, Events, Gallery, Heading, SaveDate } from "./sections";
import { display, grid, root } from "./theme";

export { Cover };

export function Template({ invitation, guest, responses, actions }: TemplateProps) {
  const { bride, groom, openingText, additionalInfo, events, mainEvent, photos } = invitation;

  return (
    <div data-invitation className={root}>
      <ViewTransition name="cover-ruang" share="morph" default="none">
        <div className="h-svh min-h-[40rem]">
          <Cover invitation={invitation} guest={guest} />
        </div>
      </ViewTransition>
      <SectionNav />

      <main>
        <div id="isi" tabIndex={-1} className="scroll-mt-14 outline-none">
          <Couple bride={bride} groom={groom} openingText={openingText} />
        </div>
        {mainEvent && <SaveDate events={events} main={mainEvent} />}
        {events.length > 0 && <Events events={events} />}
        {photos.gallery.length > 0 && <Gallery photos={photos.gallery} />}

        {additionalInfo && (
          <section className={`${grid} py-16`}>
            <Heading className="col-span-6 lg:col-span-4">{copy.invitation.info}</Heading>
            <p className="col-span-6 whitespace-pre-line lg:col-span-6">{additionalInfo}</p>
          </section>
        )}

        <section id="rsvp" className={`${grid} scroll-mt-14 py-20`}>
          <Heading className="col-span-6 lg:col-span-4">{copy.invitation.rsvpTitle}</Heading>
          <div className="col-span-6 lg:col-span-6">
            <RsvpForm
              layout="sentence"
              maxPax={guest.maxPax}
              initial={responses.rsvp}
              closed={responses.rsvpClosed}
              action={actions?.rsvp ?? null}
            />
          </div>
        </section>

        <section className={`${grid} py-20`}>
          <Heading className="col-span-6 lg:col-span-4">{copy.invitation.wishTitle}</Heading>
          <div className="col-span-6 lg:col-span-8">
            <div className="max-w-xl">
              <WishForm initial={responses.wish} action={actions?.wish ?? null} />
            </div>
            <div className="mt-16">
              <WishList
                wishes={responses.wishes}
                className="grid gap-14"
                itemClassName="border-t border-(--inv-ink) pt-5 [&>p:first-child]:text-3xl [&>p:first-child]:leading-snug [&>p:first-child]:italic [&>p:last-child]:mt-3 odd:lg:mr-24 even:ml-8 even:lg:ml-24"
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-(--inv-mark) pb-[env(safe-area-inset-bottom)]">
        <div className={`${grid} py-20`}>
          <p className={`${display} col-span-6 text-4xl font-semibold break-words lg:col-span-8 lg:text-6xl`}>
            {bride.nickname} &amp; {groom.nickname}
          </p>
          <p className="col-span-5 mt-6 italic lg:col-span-4">{copy.invitation.thanks}</p>
        </div>
      </footer>
    </div>
  );
}
