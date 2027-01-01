import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PhotoManager } from "@/features/photos/photo-manager";
import { WithPreview } from "@/features/wedding/with-preview";
import { copy } from "@/lib/copy/id";
import { listPhotos } from "@/lib/data/couple/photos";
import { getWedding } from "@/lib/data/couple/wedding";
import { toInvitationView } from "@/lib/invitation-view";

export const metadata: Metadata = { title: copy.photos.title, robots: { index: false } };

export default async function Photos() {
  const wedding = await getWedding();
  if (!wedding) redirect("/dashboard");
  const photos = await listPhotos();
  const view = toInvitationView(wedding, [], photos);

  return (
    // Differs after any upload, delete or reorder, so the preview reloads.
    <WithPreview version={photos.map((photo) => photo.id).join()}>
      <h1 className="text-headline font-bold">{copy.photos.title}</h1>
      <p className="mt-3 mb-8 text-muted">{copy.photos.intro}</p>
      <PhotoManager
        cover={view.photos.cover}
        bride={view.bride.photo}
        groom={view.groom.photo}
        gallery={view.photos.gallery}
        published={wedding.status === "published"}
      />
    </WithPreview>
  );
}
