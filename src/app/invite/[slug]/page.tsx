import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { submitRsvp, submitWish } from "@/features/responses/guest-actions";
import { copy } from "@/lib/copy/id";
import { getInvitationBySlug } from "@/lib/data/public/invitation";
import { toInvitationView } from "@/lib/invitation-view";
import { siteUrl } from "@/lib/site-url";
import { SHARE_WIDTH } from "@/lib/validation/limits";
import { getTemplateOrDefault } from "@/templates/registry";

export async function generateMetadata({ params }: PageProps<"/invite/[slug]">): Promise<Metadata> {
  const data = await getInvitationBySlug((await params).slug);
  const title = {
    notFound: () => copy.invite.notFoundTitle,
    unpublished: () => copy.invite.closedTitle,
    // Names the couple, never the guest.
    published: () =>
      data.status === "published"
        ? copy.invite.title(data.wedding.brideNickname, data.wedding.groomNickname)
        : "",
  }[data.status]();

  // The link is private: keep it out of search results and other sites' logs.
  const metadata: Metadata = {
    title,
    robots: { index: false, follow: false },
    referrer: "strict-origin-when-cross-origin",
  };
  if (data.status !== "published") return metadata;

  // The preview a chat app draws under the link: the couple and their cover photo.
  const cover = data.photos.find((photo) => photo.role === "cover");
  const width = cover && Math.min(cover.width, SHARE_WIDTH);
  return {
    ...metadata,
    metadataBase: siteUrl(),
    openGraph: {
      title,
      type: "website",
      locale: "id_ID",
      images: cover && {
        url: `/media/${cover.storageKey}/share.jpg`,
        width,
        height: Math.round((cover.height * width!) / cover.width),
        alt: copy.photos.coverAlt,
      },
    },
  };
}

export default async function Invite({ params }: PageProps<"/invite/[slug]">) {
  await connection(); // always what is saved now
  const { slug } = await params;
  const data = await getInvitationBySlug(slug);
  if (data.status === "notFound") notFound();
  if (data.status === "unpublished") {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6">
        <h1 className="text-title font-bold">{copy.invite.closedTitle}</h1>
        <p className="mt-2 text-muted">{copy.invite.closedBody}</p>
      </main>
    );
  }

  const { Template } = await getTemplateOrDefault(data.wedding.templateId).load();
  const { wishes, ...responses } = data.responses;

  return (
    <Template
      invitation={toInvitationView(data.wedding, data.events, data.photos)}
      guest={data.guest}
      // Wishes have no public ID, so their place in the list serves as one.
      responses={{ ...responses, wishes: wishes.map((wish, i) => ({ id: String(i), ...wish })) }}
      actions={{ rsvp: submitRsvp.bind(null, slug), wish: submitWish.bind(null, slug) }}
    />
  );
}
