import Image from "next/image";
import { Countdown } from "@/invitation-kit/countdown";
import { Lightbox } from "@/invitation-kit/lightbox";
import { copy } from "@/lib/copy/id";
import { dateParts, formatLongDate, formatTimeRange } from "@/lib/datetime";
import type { EventView, PersonView, PhotoView } from "../types";
import { Bloom } from "./ornaments";
import { display } from "./theme";

const column = "mx-auto w-full max-w-[35rem] px-6";

export function Heading({ children }: { children: React.ReactNode }) {
  return <h2 className="m-rise mb-10 text-center text-4xl text-(--inv-accent)">{children}</h2>;
}

function Person({ person, side }: { person: PersonView; side: "start" | "end" }) {
  return (
    <div className={`m-rise w-[78%] text-center ${side === "start" ? "self-start" : "self-end"}`}>
      <div className="relative aspect-[3/4] overflow-hidden rounded-t-full border border-(--inv-accent)">
        {person.photo ? (
          <Image
            src={person.photo.src}
            alt={person.photo.alt}
            fill
            sizes="(min-width: 600px) 400px, 70vw"
            className="rounded-t-full object-cover p-2"
          />
        ) : (
          <span aria-hidden className={`${display} grid h-full place-items-center text-8xl text-(--inv-accent)`}>
            {person.nickname.charAt(0)}
          </span>
        )}
      </div>
      <h3 className="mt-5 text-3xl break-words">{person.name}</h3>
      {person.parents && <p className="mt-2 text-base opacity-80">{person.parents}</p>}
    </div>
  );
}

export function Couple({ bride, groom, openingText }: { bride: PersonView; groom: PersonView; openingText: string | null }) {
  return (
    <section aria-label={copy.invitation.couple} className={`${column} py-20`}>
      {openingText && <p className="m-rise mb-16 text-center text-xl whitespace-pre-line">{openingText}</p>}
      <div className="flex flex-col gap-10">
        <Person person={bride} side="start" />
        <p aria-hidden className={`${display} m-rise text-center text-5xl text-(--inv-accent)`}>
          &amp;
        </p>
        <Person person={groom} side="end" />
      </div>
    </section>
  );
}

export function SaveDate({ events, main }: { events: EventView[]; main: EventView }) {
  const date = dateParts(main.startsAt, main.timezone);
  return (
    <section aria-label={copy.invitation.saveDate} className={`${column} py-16 text-center`}>
      <div className={`m-rise ${display}`}>
        <p className="text-3xl text-(--inv-accent)">{date.weekday}</p>
        <p className="mt-2 text-6xl leading-tight">
          {date.day} {date.month}
        </p>
        <p className="text-3xl">{date.year}</p>
      </div>
      <Countdown events={events} className="mt-8 text-xl" />
    </section>
  );
}

export function Events({ events }: { events: EventView[] }) {
  return (
    <section id="acara" className={`${column} scroll-mt-14 py-20 text-center`}>
      <Heading>{copy.invitation.events}</Heading>
      <ol>
        {events.map((event, index) => (
          <li key={event.id} className="flex flex-col items-center">
            <span aria-hidden className="h-16 w-px bg-(--inv-accent)/60" />
            <Bloom className="size-10" />
            <div className="m-rise pt-4 pb-6">
              <h3 className="text-3xl break-words">{event.name}</h3>
              <p className="mt-3">{formatLongDate(event.startsAt, event.timezone)}</p>
              <p className="font-bold text-(--inv-accent)">
                {formatTimeRange(event.startsAt, event.endsAt, event.timezone)}
              </p>
              {/* The nav's "Lokasi" link lands on the first venue. */}
              <div id={index === 0 ? "lokasi" : undefined} className="mt-4 scroll-mt-16">
                <p className="font-bold">{event.venueName}</p>
                <p className="mx-auto max-w-sm text-base break-words opacity-80">{event.address}</p>
                {event.mapsUrl && (
                  <a
                    href={event.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex min-h-11 items-center underline decoration-(--inv-accent) underline-offset-4"
                  >
                    {copy.invitation.map}
                  </a>
                )}
              </div>
              {event.note && <p className="mt-2 text-base opacity-80">{event.note}</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Gallery({ photos }: { photos: PhotoView[] }) {
  const single = photos.length === 1;
  return (
    <section className="py-20">
      <Heading>{copy.invitation.gallery}</Heading>
      <Lightbox photos={photos} className="mx-auto max-w-[35rem]">
        <ul
          className={`flex snap-x snap-mandatory gap-3 overflow-x-auto px-[11%] [scrollbar-width:none] ${single ? "justify-center" : ""}`}
        >
          {photos.map((photo, index) => (
            <li key={photo.id} className="w-full shrink-0 snap-center">
              <button
                type="button"
                data-lightbox-index={index}
                aria-label={`${copy.invitation.enlarge}: ${photo.alt}`}
                className="relative block aspect-[3/4] w-full overflow-hidden rounded-t-full active:scale-[0.99]"
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(min-width: 600px) 440px, 78vw"
                  className="object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      </Lightbox>
    </section>
  );
}
