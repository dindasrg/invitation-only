import { sql } from "drizzle-orm";
import { check, index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import type { TimeZone } from "@/templates/types";

const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());
const time = (name: string) => integer(name, { mode: "timestamp_ms" });
const createdAt = () =>
  time("created_at")
    .notNull()
    .$defaultFn(() => new Date());
const updatedAt = () =>
  time("updated_at")
    .notNull()
    .$defaultFn(() => new Date())
    .$onUpdateFn(() => new Date());

// --- Owned by Better Auth. The property names must match its field names. ---

export const user = sqliteTable("user", {
  id: id(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" }).notNull().default(false),
  image: text("image"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const session = sqliteTable(
  "session",
  {
    id: id(),
    token: text("token").notNull().unique(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    expiresAt: time("expires_at").notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("session_user_idx").on(t.userId)],
);

export const account = sqliteTable(
  "account",
  {
    id: id(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: time("access_token_expires_at"),
    refreshTokenExpiresAt: time("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("account_user_idx").on(t.userId)],
);

export const verification = sqliteTable(
  "verification",
  {
    id: id(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: time("expires_at").notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("verification_identifier_idx").on(t.identifier)],
);

// --- Application tables ---

export const weddings = sqliteTable("weddings", {
  id: id(),
  // Unique: one wedding per account.
  ownerId: text("owner_id")
    .notNull()
    .unique()
    .references(() => user.id, { onDelete: "cascade" }),
  // Not a foreign key: templates live in code.
  templateId: text("template_id").notNull(),
  status: text("status", { enum: ["draft", "published"] })
    .notNull()
    .default("draft"),
  brideName: text("bride_name").notNull(),
  brideNickname: text("bride_nickname").notNull(),
  brideParents: text("bride_parents"),
  groomName: text("groom_name").notNull(),
  groomNickname: text("groom_nickname").notNull(),
  groomParents: text("groom_parents"),
  openingText: text("opening_text"),
  additionalInfo: text("additional_info"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

const weddingId = () =>
  text("wedding_id")
    .notNull()
    .references(() => weddings.id, { onDelete: "cascade" });

export const events = sqliteTable(
  "events",
  {
    id: id(),
    weddingId: weddingId(),
    name: text("name").notNull(),
    startsAt: integer("starts_at").notNull(), // UTC ms
    endsAt: integer("ends_at"),
    timezone: text("timezone").$type<TimeZone>().notNull(),
    venueName: text("venue_name").notNull(),
    address: text("address").notNull(),
    mapsUrl: text("maps_url"),
    note: text("note"),
    position: integer("position").notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("events_wedding_idx").on(t.weddingId, t.position)],
);

export const photos = sqliteTable(
  "photos",
  {
    id: id(),
    weddingId: weddingId(),
    role: text("role", { enum: ["cover", "bride", "groom", "gallery"] }).notNull(),
    storageKey: text("storage_key").notNull().unique(),
    width: integer("width").notNull(),
    height: integer("height").notNull(),
    position: integer("position").notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    index("photos_wedding_idx").on(t.weddingId, t.position),
    uniqueIndex("photos_single_role_idx")
      .on(t.weddingId, t.role)
      .where(sql`${t.role} <> 'gallery'`),
  ],
);

export const guests = sqliteTable(
  "guests",
  {
    id: id(),
    weddingId: weddingId(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    maxPax: integer("max_pax").notNull().default(2),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("guests_wedding_idx").on(t.weddingId, t.createdAt)],
);

// One row per guest: the primary key makes duplicates impossible.
const guestKey = () =>
  text("guest_id")
    .primaryKey()
    .references(() => guests.id, { onDelete: "cascade" });

export const rsvps = sqliteTable(
  "rsvps",
  {
    guestId: guestKey(),
    status: text("status", { enum: ["attending", "declined"] }).notNull(),
    pax: integer("pax").notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [check("rsvps_pax_check", sql`${t.pax} >= 0`)],
);

export const wishes = sqliteTable("wishes", {
  guestId: guestKey(),
  message: text("message").notNull(),
  isHidden: integer("is_hidden", { mode: "boolean" }).notNull().default(false),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});
