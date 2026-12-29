import { z } from "zod";
import { copy } from "@/lib/copy/id";
import { zonedToUtc, zoneLabels } from "@/lib/datetime";
import type { TimeZone } from "@/templates/types";
import { maxLength } from "./limits";

const text = (max: number) => z.string().trim().max(max, copy.validation.tooLong(max));
const required = (max: number) => text(max).min(1, copy.validation.required);
/** An empty box clears the value. */
const optional = (max: number) => text(max).transform((value) => value || null);

const names = {
  brideName: required(maxLength.name),
  brideNickname: required(maxLength.nickname),
  groomName: required(maxLength.name),
  groomNickname: required(maxLength.nickname),
};

export const createWeddingSchema = z.object({ templateId: z.string(), ...names });

export const detailsSchema = z.object({
  ...names,
  brideParents: optional(maxLength.parents),
  groomParents: optional(maxLength.parents),
  openingText: optional(maxLength.openingText),
  additionalInfo: optional(maxLength.additionalInfo),
});

const mapsHosts = ["maps.google.com", "maps.google.co.id", "maps.app.goo.gl"];
const pathHosts = ["google.com", "www.google.com", "google.co.id", "www.google.co.id", "goo.gl"];

function isMapsUrl(value: string) {
  const url = URL.parse(value);
  if (!url || url.protocol !== "https:" || url.username || url.password || url.port) return false;
  if (mapsHosts.includes(url.hostname)) return true;
  return pathHosts.includes(url.hostname) && /^\/maps(\/|$)/.test(url.pathname);
}

const time = z.iso.time({ precision: -1, error: copy.validation.time });

export const eventSchema = z
  .object({
    name: required(maxLength.eventName),
    date: z.iso.date(copy.validation.date),
    startTime: time,
    endTime: z.union([z.literal(""), time]),
    timezone: z.enum(Object.keys(zoneLabels) as [TimeZone, ...TimeZone[]]),
    venueName: required(maxLength.venueName),
    address: required(maxLength.address),
    mapsUrl: text(maxLength.mapsUrl)
      .refine((value) => value === "" || isMapsUrl(value), copy.validation.maps)
      .transform((value) => value || null),
    note: optional(maxLength.note),
  })
  // "HH:MM" strings compare in time order.
  .refine((event) => event.endTime === "" || event.endTime > event.startTime, {
    path: ["endTime"],
    message: copy.validation.endBeforeStart,
  })
  .transform(({ date, startTime, endTime, ...event }) => ({
    ...event,
    startsAt: zonedToUtc(date, startTime, event.timezone),
    endsAt: endTime ? zonedToUtc(date, endTime, event.timezone) : null,
  }));
