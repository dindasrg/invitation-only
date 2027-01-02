import { ViewTransition } from "react";
import { RsvpForm } from "@/invitation-kit/rsvp-form";
import { SectionNav } from "@/invitation-kit/section-nav";
import { WishForm } from "@/invitation-kit/wish-form";
import { WishList } from "@/invitation-kit/wish-list";
import { copy } from "@/lib/copy/id";
import type { TemplateProps } from "../types";
import { Cover } from "./cover";
import { Buketan, Tumpal } from "./ornaments";
import { Couple, Events, Gallery, Heading, SaveDate } from "./sections";
import { bands, column, display, root } from "./theme";

export { Cover };

// On wide screens the cover becomes a fixed head panel, like the end of a long cloth.
export function Template({ invitation, guest, responses, actions }: TemplateProps) {
  const { bride, groom, openingText, additionalInfo, events, mainEvent, photos } = invitation;

  return (
    <div data-invitation className={`${root} lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start`}>
      <ViewTransition name="cover-pesisir" share="morph" default="none">
        <div className="h-svh min-h-[40rem] lg:sticky lg:top-0 lg:min-h-0">
          <Cover invitation={invitation} guest={guest} />
        </div>
      </ViewTransition>

      <div className="min-w-0">
        <SectionNav />
        <main>
          <div id="isi" tabIndex={-1} className="scroll-mt-14 outline-none">
            <Couple bride={bride} groom={groom} openingText={openingText} />
          </div>
          {mainEvent && <SaveDate events={events} main={mainEvent} />}
          {events.length > 0 && <Events events={events} />}
          {photos.gallery.length > 0 && <Gallery photos={photos.gallery} />}

          {additionalInfo && (
            <section className={`${bands.shell} py-14`}>
              <div className={column}>
                <Heading>{copy.invitation.info}</Heading>
                <p className="whitespace-pre-line">{additionalInfo}</p>
              </div>
            </section>
          )}

          <Tumpal className="text-(--p-teal)" />
          <section id="rsvp" className={`${bands.teal} scroll-mt-14 py-16`}>
            <div className={column}>
              <Heading>{copy.invitation.rsvpTitle}</Heading>
              <div className="bg-(--p-cloth) p-5 text-center text-(--p-teal) [--inv-accent:var(--p-red)] [--inv-ink:var(--p-teal)] sm:p-8">
                <RsvpForm
                  maxPax={guest.maxPax}
                  initial={responses.rsvp}
                  closed={responses.rsvpClosed}
                  action={actions?.rsvp ?? null}
                />
              </div>
            </div>
          </section>

          <section className="py-16">
            <div className={column}>
              <Heading>{copy.invitation.wishTitle}</Heading>
              <WishForm initial={responses.wish} action={actions?.wish ?? null} />
              <div className="mt-12">
                <WishList
                  wishes={responses.wishes}
                  className="gap-6 sm:columns-2"
                  itemClassName="mb-6 break-inside-avoid border-l-4 border-(--inv-accent) pl-4"
                />
              </div>
            </div>
          </section>
        </main>

        <footer className={`${bands.red} relative overflow-hidden pb-[env(safe-area-inset-bottom)]`}>
          <Buketan className="absolute -right-20 -bottom-24 w-64" />
          <div className={`${column} relative py-20`}>
            <p className="max-w-64">{copy.invitation.thanks}</p>
            <p className={`${display} mt-4 max-w-72 text-4xl break-words`}>
              {bride.nickname} &amp; {groom.nickname}
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
