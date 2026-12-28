import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { EventEditor } from "@/features/wedding/event-editor";
import { previewVersion } from "@/features/wedding/preview-version";
import { WithPreview } from "@/features/wedding/with-preview";
import { copy } from "@/lib/copy/id";
import { listEvents } from "@/lib/data/couple/events";
import { getWedding } from "@/lib/data/couple/wedding";
import { toInvitationView } from "@/lib/invitation-view";

export const metadata: Metadata = { title: copy.events.title, robots: { index: false } };

export default async function Events() {
  const wedding = await getWedding();
  if (!wedding) redirect("/dashboard");
  const events = await listEvents();

  return (
    <WithPreview version={previewVersion(wedding, events)}>
      <h1 className="text-headline font-bold">{copy.events.title}</h1>
      <p className="mt-3 mb-8 text-muted">{copy.events.intro}</p>
      <EventEditor
        events={toInvitationView(wedding, events).events}
        published={wedding.status === "published"}
      />
    </WithPreview>
  );
}
