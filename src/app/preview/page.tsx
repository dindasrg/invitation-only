import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { copy } from "@/lib/copy/id";
import { listEvents } from "@/lib/data/couple/events";
import { listPhotos } from "@/lib/data/couple/photos";
import { getWedding } from "@/lib/data/couple/wedding";
import { toInvitationView } from "@/lib/invitation-view";
import { getTemplate, getTemplateOrDefault } from "@/templates/registry";

export const metadata: Metadata = { title: copy.wedding.previewTitle, robots: { index: false } };

/** The signed-in couple's own draft, in their design or any other. */
export default async function Preview({ searchParams }: PageProps<"/preview">) {
  const wedding = await getWedding();
  if (!wedding) redirect("/dashboard");
  const { template: requested } = await searchParams;
  const template =
    (typeof requested === "string" && getTemplate(requested)) || getTemplateOrDefault(wedding.templateId);
  const [events, photos, { Template }] = await Promise.all([listEvents(), listPhotos(), template.load()]);

  return (
    <Template
      invitation={toInvitationView(wedding, events, photos)}
      guest={{ name: copy.catalogue.sampleGuest, maxPax: 2 }}
      responses={{ rsvp: null, wish: null, wishes: [] }}
      actions={null}
    />
  );
}
