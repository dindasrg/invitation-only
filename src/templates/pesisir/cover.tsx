import { OpenButton } from "@/invitation-kit/open-button";
import { copy } from "@/lib/copy/id";
import { formatLongDate } from "@/lib/datetime";
import type { CoverProps } from "../types";
import { Buketan, Tumpal } from "./ornaments";
import { display, root } from "./theme";
import "./pesisir.css";

/** Fills whatever box it is given, so it can also serve as a thumbnail. */
export function Cover({ invitation, guest }: CoverProps) {
  const { bride, groom, mainEvent } = invitation;
  // Shrink long nicknames so they stay on one line.
  const longest = Math.max(bride.nickname.length, groom.nickname.length, 4);
  const size = { fontSize: `min(${(150 / longest).toFixed(1)}cqw, 8.5rem)` };

  return (
    <div data-invitation className={`${root} h-full [container-type:size]`}>
      <header data-cover className="relative flex h-full flex-col overflow-hidden bg-(--p-teal) text-(--p-cloth) [--inv-accent:var(--p-cloth)]">
        {/* The lining, seen once the cloth unfolds. */}
        <div aria-hidden className="absolute inset-0 flex flex-col justify-between py-4 text-(--p-red)">
          {Array.from({ length: 12 }, (_, i) => (
            <Tumpal key={i} flip={i % 2 === 1} />
          ))}
        </div>
        <div aria-hidden className="absolute inset-0 [perspective:1200px]">
          {[0, 1, 2].map((panel) => (
            <div
              key={panel}
              className="p-panel absolute inset-y-0 w-[calc(100%/3+1px)] bg-(--p-red)"
              style={{ left: `${(panel * 100) / 3}%`, transitionDelay: `${panel * 120}ms` }}
            />
          ))}
        </div>
        <Buketan className="absolute -top-[6cqh] -right-[20cqw] w-[min(92cqw,30rem,40cqh)] -rotate-90" />

        <div className="relative flex flex-1 flex-col justify-end px-6 pt-24">
          <div className="p-card relative isolate -mx-6 px-6 pt-4 pb-6">
            <p className="text-xl">{copy.invitation.wedding}</p>
            <h1 className="mt-2 leading-[1.02] break-words" style={size}>
              {bride.nickname}
              <span className="block text-[0.55em] leading-[1.1]">&amp;</span>
              {groom.nickname}
            </h1>
            {mainEvent && (
              <p className="mt-3 font-bold">{formatLongDate(mainEvent.startsAt, mainEvent.timezone)}</p>
            )}

            <div className="mt-8 border-t-2 border-(--p-cloth) pt-4">
              <p className="text-base">{copy.invitation.to}</p>
              <p className={`${display} text-2xl break-words`}>{guest.name}</p>
              <OpenButton
                target="isi"
                delay={900}
                className="mt-5 inline-flex min-h-12 items-center bg-(--p-cloth) px-8 font-bold text-(--p-red) transition duration-[120ms] active:scale-[0.98]"
              >
                {copy.invitation.open}
              </OpenButton>
            </div>
          </div>
        </div>
        <div className="relative bg-(--p-red)">
          <Tumpal className="text-(--p-cloth)" />
        </div>
      </header>
    </div>
  );
}
