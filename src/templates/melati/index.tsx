import { ViewTransition } from "react";
import { RsvpForm } from "@/invitation-kit/rsvp-form";
import { SectionNav } from "@/invitation-kit/section-nav";
import { WishForm } from "@/invitation-kit/wish-form";
import { WishList } from "@/invitation-kit/wish-list";
import { copy } from "@/lib/copy/id";
import type { TemplateProps } from "../types";
import { Cover } from "./cover";
import { Bloom } from "./ornaments";
import { Couple, Events, Gallery, Heading, SaveDate } from "./sections";
import { display, light, root } from "./theme";

export { Cover };

const column = "mx-auto w-full max-w-[35rem] px-6";

export function Template({ invitation, guest, responses, actions }: TemplateProps) {
  const { bride, groom, openingText, additionalInfo, events, mainEvent, photos } = invitation;

  return (
    <div data-invitation className={root}>
      <ViewTransition name="cover-melati" share="morph" default="none">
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
          <section className={`${column} py-16 text-center`}>
            <Heading>{copy.invitation.info}</Heading>
            <p className="m-rise whitespace-pre-line">{additionalInfo}</p>
          </section>
        )}

        <div className={light}>
          <section id="rsvp" className={`${column} scroll-mt-14 py-20 text-center`}>
            <Heading>{copy.invitation.rsvpTitle}</Heading>
            <RsvpForm
              maxPax={guest.maxPax}
              initial={responses.rsvp}
              closed={responses.rsvpClosed}
              action={actions?.rsvp ?? null}
            />
          </section>

          <section className={`${column} pb-24 text-center`}>
            <Heading>{copy.invitation.wishTitle}</Heading>
            <WishForm initial={responses.wish} action={actions?.wish ?? null} />
            <div className="mt-14">
              <WishList
                wishes={responses.wishes}
                className="grid gap-10"
                itemClassName="border-t border-(--inv-line) pt-8"
              />
            </div>
          </section>
        </div>
      </main>

      <footer className={`${column} py-20 pb-[calc(5rem+env(safe-area-inset-bottom))] text-center`}>
        <Bloom className="mx-auto size-10" />
        <p className="mt-6">{copy.invitation.thanks}</p>
        <p className={`${display} mt-4 text-4xl break-words`}>
          {bride.nickname} &amp; {groom.nickname}
        </p>
      </footer>
    </div>
  );
}
