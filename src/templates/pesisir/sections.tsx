import Image from "next/image";
import { Countdown } from "@/invitation-kit/countdown";
import { Lightbox } from "@/invitation-kit/lightbox";
import { copy } from "@/lib/copy/id";
import { dateParts, formatLongDate, formatTimeRange } from "@/lib/datetime";
import type { EventView, PersonView, PhotoView } from "../types";
import { Buketan, Tumpal } from "./ornaments";
import { bands, column, display } from "./theme";

export function Heading({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-8 text-5xl leading-tight">{children}</h2>;
}

function Person({ person, flipped }: { person: PersonView; flipped: boolean }) {
  return (
    <div
      className={`p-wipe grid ${flipped ? `grid-cols-[11fr_9fr] ${bands.teal}` : `grid-cols-[9fr_11fr] ${bands.shell}`}`}
    >
      <div className={`relative min-h-64 ${flipped ? "order-last" : ""}`}>
        {person.photo ? (
          <Image
            src={person.photo.src}
            alt={person.photo.alt}
            fill
            sizes="(min-width: 1024px) 25vw, 45vw"
            className="object-cover"
          />
        ) : (
          <span
            aria-hidden
            className={`${display} grid h-full place-items-center bg-(--p-red) text-8xl text-(--p-cloth)`}
          >
            {person.nickname.charAt(0)}
          </span>
        )}
      </div>
      <div className={`flex min-w-0 flex-col justify-end p-4 py-8 sm:p-6 ${flipped ? "text-right" : ""}`}>
        <h3 className="text-xl leading-snug break-words sm:text-3xl">{person.name}</h3>
        {person.parents && <p className="mt-3 text-base break-words">{person.parents}</p>}
      </div>
    </div>
  );
}

export function Couple({ bride, groom, openingText }: { bride: PersonView; groom: PersonView; openingText: string | null }) {
  return (
    <section aria-label={copy.invitation.couple}>
      {openingText && (
        <p className={`${column} ${display} py-16 text-3xl leading-snug whitespace-pre-line`}>{openingText}</p>
      )}
      <Person person={bride} flipped={false} />
      <Person person={groom} flipped />
    </section>
  );
}

export function SaveDate({ events, main }: { events: EventView[]; main: EventView }) {
  const date = dateParts(main.startsAt, main.timezone);
  return (
    <section aria-label={copy.invitation.saveDate} className="relative overflow-hidden pt-14">
      <div className={`${column} relative`}>
        <p className={`${display} text-4xl text-(--inv-accent)`}>{date.weekday}</p>
        <p className={`${display} text-[11rem] leading-[1.05] text-(--inv-accent)`}>{date.day}</p>
        <p className={`${display} text-4xl`}>
          {date.month} {date.year}
        </p>
      </div>
      <Buketan className="absolute top-6 -right-24 w-64 -scale-x-100 rotate-180 sm:-right-16 sm:w-72" />
      <div className="relative mt-12">
        <Tumpal className="text-(--p-teal)" />
        <div className={`${bands.teal} p-wipe px-4 py-6 text-center`}>
          <Countdown
            events={events}
            precision="seconds"
            className={`${display} min-h-[4.5rem] items-center text-2xl [&_[data-unit]]:grid [&_[data-unit]]:min-w-14 [&_b]:text-5xl [&_b]:font-normal [&_small]:font-(family-name:--inv-body) [&_small]:text-base`}
          />
        </div>
        <Tumpal flip className="text-(--p-teal)" />
      </div>
    </section>
  );
}

const eventBands = [bands.red, bands.shell, bands.teal];

export function Events({ events }: { events: EventView[] }) {
  return (
    <section id="acara" className="scroll-mt-14 pt-16">
      <div className={column}>
        <Heading>{copy.invitation.events}</Heading>
      </div>
      <ol>
        {events.map((event, index) => (
          <li key={event.id} className={`p-wipe py-12 ${eventBands[index % eventBands.length]}`}>
            <div className={column}>
              <h3 className="text-3xl break-words">{event.name}</h3>
              <p className={`${display} mt-3 text-[2.5rem] leading-tight`}>
                {formatTimeRange(event.startsAt, event.endsAt, event.timezone)}
              </p>
              <p className="font-bold">{formatLongDate(event.startsAt, event.timezone)}</p>
              {/* The nav's "Lokasi" link lands on the first venue. */}
              <div id={index === 0 ? "lokasi" : undefined} className="mt-6 scroll-mt-16">
                <p className="text-xl font-bold break-words">{event.venueName}</p>
                <p className="max-w-md break-words">{event.address}</p>
                {event.mapsUrl && (
                  <a
                    href={event.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex min-h-11 items-center border-2 border-current px-5 font-bold transition duration-[120ms] active:scale-[0.98]"
                  >
                    {copy.invitation.map}
                  </a>
                )}
              </div>
              {event.note && <p className="mt-4 text-base">{event.note}</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Gallery({ photos }: { photos: PhotoView[] }) {
  return (
    <section className="py-16">
      <div className={column}>
        <Heading>{copy.invitation.gallery}</Heading>
      </div>
      <Lightbox photos={photos} className="px-1">
        <ul className={`gap-1 ${photos.length === 1 ? "mx-auto max-w-md" : "columns-2 md:columns-3"}`}>
          {photos.map((photo, index) => (
            <li key={photo.id} className="mb-1 break-inside-avoid">
              <button
                type="button"
                data-lightbox-index={index}
                aria-label={`${copy.invitation.enlarge}: ${photo.alt}`}
                className="block w-full active:scale-[0.99]"
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  sizes="(min-width: 1024px) 20vw, (min-width: 768px) 33vw, 50vw"
                  className="h-auto w-full"
                />
              </button>
            </li>
          ))}
        </ul>
      </Lightbox>
    </section>
  );
}
