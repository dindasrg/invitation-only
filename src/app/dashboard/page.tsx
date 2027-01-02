import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Button, buttonClass } from "@/components/ui/button";
import { Summary } from "@/features/responses/summary";
import { CreateForm } from "@/features/wedding/create-form";
import { PublishControl } from "@/features/wedding/publish-control";
import { requireUser } from "@/lib/auth/session";
import { copy } from "@/lib/copy/id";
import { listEvents } from "@/lib/data/couple/events";
import { listPhotos } from "@/lib/data/couple/photos";
import { listResponses } from "@/lib/data/couple/responses";
import { getWedding } from "@/lib/data/couple/wedding";
import { defaultTemplateId, getTemplate, templates } from "@/templates/registry";
import { signOut } from "./actions";

export const metadata: Metadata = { title: copy.dashboard.title, robots: { index: false } };

export default async function Dashboard({ searchParams }: PageProps<"/dashboard">) {
  const user = await requireUser();
  const wedding = await getWedding();
  const { template: requested } = await searchParams;
  const chosen = typeof requested === "string" ? getTemplate(requested) : undefined;

  // Arriving from a demo with a wedding already: try that design on it.
  if (wedding && chosen) redirect(`/dashboard/template?template=${chosen.id}`);

  const account = (
    <form action={signOut} className="mt-16 border-t border-line pt-4">
      <p className="text-sm break-words text-muted">{copy.dashboard.signedInAs(user.email)}</p>
      <Button type="submit" variant="quiet" className="px-0">
        {copy.dashboard.signOut}
      </Button>
    </form>
  );

  if (!wedding) {
    return (
      <div className="mx-auto max-w-md">
        <h1 className="text-headline font-bold">{copy.wedding.createTitle}</h1>
        <p className="mt-3 mb-10 text-muted">{copy.wedding.createIntro}</p>
        <CreateForm
          templates={Object.values(templates).map(({ id, name, tagline }) => ({ id, name, tagline }))}
          selected={chosen?.id ?? defaultTemplateId}
        />
        {account}
      </div>
    );
  }

  const [events, photos, responses] = await Promise.all([listEvents(), listPhotos(), listResponses()]);
  const todo = [
    !events.length && ["/dashboard/events", copy.wedding.todo.events],
    !wedding.brideParents && ["/dashboard/details", copy.wedding.todo.brideParents, true],
    !wedding.groomParents && ["/dashboard/details", copy.wedding.todo.groomParents, true],
    !wedding.openingText && ["/dashboard/details", copy.wedding.todo.openingText, true],
    !photos.some((photo) => photo.role === "cover") && ["/dashboard/photos", copy.wedding.todo.cover, true],
  ].filter((item) => item !== false) as [string, string, boolean?][];
  const published = wedding.status === "published";
  const canPublish = !published && events.length > 0;

  return (
    <div className="max-w-xl">
      <h1 className="text-headline font-bold break-words">
        {wedding.brideNickname} &amp; {wedding.groomNickname}
      </h1>
      <p className="mt-2 text-muted">
        {published ? copy.wedding.published : copy.wedding.draft}
      </p>
      <PublishControl published={published} ready={events.length > 0}>
        <Link href="/preview" target="_blank" className={buttonClass(canPublish ? "secondary" : "primary")}>
          {copy.wedding.preview}
        </Link>
      </PublishControl>
      {published && (
        <p className="mt-4">
          <Link href="/dashboard/guests" className={buttonClass("quiet", "px-0")}>
            {copy.publish.guestsLink}
          </Link>
        </p>
      )}

      {/* Kept after unpublishing, as long as there is something to show. */}
      {responses.length > 0 && (published || responses.some((row) => row.rsvpStatus || row.wish)) && (
        <>
          <h2 className="mt-12 mb-4 text-title font-bold">{copy.responses.title}</h2>
          <Summary rows={responses} />
          <Link href="/dashboard/responses" className={buttonClass("quiet", "mt-2 px-0")}>
            {copy.responses.seeAll}
          </Link>
        </>
      )}

      <h2 className="mt-12 text-title font-bold">{copy.wedding.todoTitle}</h2>
      {todo.length === 0 ? (
        <p className="mt-3 text-muted">{copy.wedding.todoDone}</p>
      ) : (
        <ul className="mt-4 border-t border-line">
          {todo.map(([href, label, optional]) => (
            <li key={label} className="border-b border-line">
              <Link href={href} className="flex min-h-14 items-center justify-between gap-4 py-2 hover:text-pandan">
                <span>{label}</span>
                {optional && <span className="text-sm text-muted">{copy.wedding.optional}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {account}
    </div>
  );
}
