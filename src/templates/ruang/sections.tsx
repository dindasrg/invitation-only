import Image from "next/image";
import { Countdown } from "@/invitation-kit/countdown";
import { Lightbox } from "@/invitation-kit/lightbox";
import { copy } from "@/lib/copy/id";
import { dateParts, formatLongDate, formatTimeRange } from "@/lib/datetime";
import type { EventView, PersonView, PhotoView } from "../types";
import { display, grid } from "./theme";

export function Heading({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <h2 className={`${display} mb-10 text-3xl font-semibold lg:text-4xl ${className}`}>{children}</h2>;
}

type Placement = { frame: string; photo: string; name: string };

/** The two portraits are deliberately different sizes. */
const placements: Record<"first" | "second", Placement> = {
  first: {
    frame: "col-span-6 lg:col-span-7",
    photo: "aspect-[4/5] w-[92%]",
    name: "text-4xl lg:text-6xl",
  },
  second: {
    frame: "col-span-4 col-start-3 mt-16 lg:col-span-4 lg:col-start-9 lg:mt-64",
    photo: "aspect-[3/4] w-full",
    name: "text-2xl lg:text-3xl",
  },
};

function Person({ person, placement }: { person: PersonView; placement: Placement }) {
  // Long names are set smaller so words aren't broken; without a photo the type is the picture.
  const long = person.name.length > 30 || person.name.split(" ").some((word) => word.length > 11);
  const size = long ? "text-2xl lg:text-4xl" : person.photo ? placement.name : "text-5xl lg:text-7xl";

  return (
    <div className={placement.frame}>
      {person.photo && (
        <div className={`r-unmask relative ${placement.photo}`}>
          <Image
            src={person.photo.src}
            alt={person.photo.alt}
            fill
            sizes="(min-width: 1024px) 640px, 90vw"
            className="object-cover"
          />
        </div>
      )}
      {/* With a photo, the name rides over its lower edge. */}
      <h3 className={`${display} relative font-semibold break-words ${size} ${person.photo ? "-mt-7 lg:-mt-10" : ""}`}>
        <span className="box-decoration-clone bg-(--inv-bg) pr-2 leading-tight">{person.name}</span>
      </h3>
      {person.parents && <p className="mt-3 max-w-sm italic break-words">{person.parents}</p>}
    </div>
  );
}

export function Couple({ bride, groom, openingText }: { bride: PersonView; groom: PersonView; openingText: string | null }) {
  return (
    <section aria-label={copy.invitation.couple} className={`${grid} items-start py-20 lg:py-32`}>
      {openingText && (
        <p className="col-span-6 mb-14 text-3xl leading-snug whitespace-pre-line lg:col-span-9 lg:text-5xl">
          {openingText}
        </p>
      )}
      <Person person={bride} placement={placements.first} />
      <Person person={groom} placement={placements.second} />
    </section>
  );
}

export function SaveDate({ events, main }: { events: EventView[]; main: EventView }) {
  const date = dateParts(main.startsAt, main.timezone);
  return (
    <section aria-label={copy.invitation.saveDate} className={`${grid} py-16`}>
      <p className={`${display} col-span-6 text-5xl leading-[1.05] font-semibold lg:col-span-12 lg:text-8xl`}>
        {date.weekday},
        <span className="block">
          {date.day} {date.month}
        </span>
        <span className="block">{date.year}</span>
      </p>
      <div className="col-span-5 col-start-2 mt-8 lg:col-span-4 lg:col-start-9">
        <Countdown
          events={events}
          precision="days"
          className="justify-start! border-t border-(--inv-ink) pt-3 text-2xl italic [&_b]:bg-(--inv-mark) [&_b]:px-1 [&_b]:not-italic"
        />
      </div>
    </section>
  );
}

export function Events({ events }: { events: EventView[] }) {
  return (
    <section id="acara" className={`${grid} scroll-mt-14 py-20`}>
      <Heading className="col-span-6 lg:col-span-4">{copy.invitation.events}</Heading>
      <ol className="col-span-6 lg:col-span-8">
        {events.map((event, index) => (
          <li
            key={event.id}
            className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-4 border-t border-(--inv-ink) py-8 sm:grid-cols-[12rem_minmax(0,1fr)]"
          >
            <p className={`${display} text-base font-semibold tabular-nums sm:text-lg`}>
              {formatTimeRange(event.startsAt, event.endsAt, event.timezone)}
            </p>
            <div className="min-w-0">
              <h3 className={`${display} text-2xl font-semibold break-words`}>{event.name}</h3>
              <p className="mt-1 italic">{formatLongDate(event.startsAt, event.timezone)}</p>
              {/* The nav's "Lokasi" link lands on the first venue. */}
              <div id={index === 0 ? "lokasi" : undefined} className="mt-4 scroll-mt-20">
                <p className="font-semibold break-words">{event.venueName}</p>
                <p className="break-words">{event.address}</p>
                {event.mapsUrl && (
                  <a
                    href={event.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex min-h-11 items-center underline decoration-(--inv-mark) decoration-4 underline-offset-4"
                  >
                    {copy.invitation.map}
                  </a>
                )}
              </div>
              {event.note && <p className="mt-3 text-base italic">{event.note}</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

type Spread = "full" | "pair" | "inset";

/** Full width, pair, inset, repeated. A pair that runs out becomes an inset. */
function paced(photos: PhotoView[]) {
  const order: Spread[] = ["full", "pair", "inset"];
  const spreads: { kind: Spread; photos: PhotoView[]; start: number }[] = [];
  for (let start = 0, turn = 0; start < photos.length; turn++) {
    let kind = order[turn % order.length];
    if (kind === "pair" && photos.length - start < 2) kind = "inset";
    const group = photos.slice(start, start + (kind === "pair" ? 2 : 1));
    spreads.push({ kind, photos: group, start });
    start += group.length;
  }
  return spreads;
}

const spreadClass: Record<Spread, string> = {
  full: "col-span-6 lg:col-span-12",
  pair: "col-span-6 grid grid-cols-2 gap-3 lg:col-span-10 lg:col-start-2 lg:gap-6",
  inset: "col-span-4 col-start-2 lg:col-span-6 lg:col-start-6",
};

export function Gallery({ photos }: { photos: PhotoView[] }) {
  return (
    <section className="py-20">
      <div className={grid}>
        <Heading className="col-span-6 lg:col-span-12">{copy.invitation.gallery}</Heading>
      </div>
      <Lightbox photos={photos}>
        <ul className={`${grid} gap-y-10 lg:gap-y-20`}>
          {paced(photos).map(({ kind, photos: group, start }) => (
            <li key={group[0].id} className={spreadClass[kind]}>
              {group.map((photo, offset) => (
                <button
                  key={photo.id}
                  type="button"
                  data-lightbox-index={start + offset}
                  aria-label={`${copy.invitation.enlarge}: ${photo.alt}`}
                  className={`r-unmask relative block w-full ${kind === "pair" ? "aspect-[3/4]" : ""} ${offset === 1 ? "mt-12" : ""}`}
                >
                  {kind === "pair" ? (
                    <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 460px, 45vw" className="object-cover" />
                  ) : (
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      width={photo.width}
                      height={photo.height}
                      sizes={kind === "full" ? "(min-width: 1152px) 1112px, 100vw" : "(min-width: 1024px) 550px, 70vw"}
                      className="h-auto w-full"
                    />
                  )}
                </button>
              ))}
            </li>
          ))}
        </ul>
      </Lightbox>
    </section>
  );
}
