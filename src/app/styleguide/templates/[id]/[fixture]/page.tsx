import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getFixture } from "@/templates/fixtures";
import { getTemplate } from "@/templates/registry";

// Internal review page for templates against edge-case data. Remove before launch.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function FixtureReview({
  params,
}: PageProps<"/styleguide/templates/[id]/[fixture]">) {
  const { id, fixture } = await params;
  const template = getTemplate(id);
  const data = getFixture(fixture);
  if (!template || !data) notFound();
  await connection(); // render per request, like a real invitation
  const { Template } = await template.load();

  return <Template {...data} actions={null} />;
}
