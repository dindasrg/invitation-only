import { z } from "zod";
import { copy } from "@/lib/copy/id";
import { MAX_GUEST_PAX, maxLength } from "./limits";

// The guest's own limit is checked where their row is read.
export const rsvpSchema = z.object({
  status: z.enum(["attending", "declined"]),
  pax: z.number().int().min(0).max(MAX_GUEST_PAX),
});

export const wishSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, copy.validation.required)
    .max(maxLength.wish, copy.validation.tooLong(maxLength.wish)),
});
