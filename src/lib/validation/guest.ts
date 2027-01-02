import { z } from "zod";
import { copy } from "@/lib/copy/id";
import { MAX_GUEST_PAX, MAX_GUESTS_PER_ADD, maxLength } from "./limits";

const name = z
  .string()
  .trim()
  .min(1, copy.validation.required)
  .max(maxLength.name, copy.guests.nameTooLong(maxLength.name));
// Coerced: forms send text.
const maxPax = z.coerce.number().int().min(1).max(MAX_GUEST_PAX);

export const addGuestsSchema = z.object({
  names: z.array(name).min(1).max(MAX_GUESTS_PER_ADD, copy.guests.tooMany(MAX_GUESTS_PER_ADD)),
  maxPax,
});

export const guestSchema = z.object({ name, maxPax });
