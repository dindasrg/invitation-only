import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DetailsForm } from "@/features/wedding/details-form";
import { previewVersion } from "@/features/wedding/preview-version";
import { WithPreview } from "@/features/wedding/with-preview";
import { copy } from "@/lib/copy/id";
import { listEvents } from "@/lib/data/couple/events";
import { getWedding } from "@/lib/data/couple/wedding";

export const metadata: Metadata = { title: copy.wedding.detailsTitle, robots: { index: false } };

export default async function Details() {
  const wedding = await getWedding();
  if (!wedding) redirect("/dashboard");
  const events = await listEvents();

  return (
    <WithPreview version={previewVersion(wedding, events)}>
      <h1 className="mb-8 text-headline font-bold">{copy.wedding.detailsTitle}</h1>
      <DetailsForm
        published={wedding.status === "published"}
        initial={{
          brideName: wedding.brideName,
          brideNickname: wedding.brideNickname,
          brideParents: wedding.brideParents,
          groomName: wedding.groomName,
          groomNickname: wedding.groomNickname,
          groomParents: wedding.groomParents,
          openingText: wedding.openingText,
          additionalInfo: wedding.additionalInfo,
        }}
      />
    </WithPreview>
  );
}
