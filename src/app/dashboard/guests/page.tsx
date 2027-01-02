import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { GuestManager } from "@/features/guests/guest-manager";
import { copy } from "@/lib/copy/id";
import { listGuests } from "@/lib/data/couple/guests";
import { getWedding } from "@/lib/data/couple/wedding";

export const metadata: Metadata = { title: copy.guests.title, robots: { index: false } };

export default async function Guests() {
  const wedding = await getWedding();
  if (!wedding) redirect("/dashboard");
  const guests = await listGuests();

  return (
    <div className="max-w-xl">
      <h1 className="text-headline font-bold">{copy.guests.title}</h1>
      <p className="mt-3 mb-8 text-muted">{copy.guests.intro}</p>
      <GuestManager
        guests={guests.map(({ id, name, slug, maxPax }) => ({ id, name, slug, maxPax })).reverse()}
        couple={`${wedding.brideNickname} & ${wedding.groomNickname}`}
        published={wedding.status === "published"}
      />
    </div>
  );
}
