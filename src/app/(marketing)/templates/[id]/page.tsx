import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { copy } from "@/lib/copy/id";
import { fixtures } from "@/templates/fixtures";
import { getTemplate, templates } from "@/templates/registry";
import { UseTemplateBar } from "./use-template-bar";

export function generateStaticParams() {
  return Object.keys(templates).map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/templates/[id]">): Promise<Metadata> {
  return { title: getTemplate((await params).id)?.name };
}

/** Full live demo with sample data. */
export default async function TemplateDemo({ params }: PageProps<"/templates/[id]">) {
  const template = getTemplate((await params).id);
  if (!template) notFound();
  const { Template } = await template.load();
  const sample = fixtures.lengkap;

  const next = `/dashboard?template=${template.id}`;

  return (
    <>
      <Template {...sample} guest={{ name: copy.catalogue.sampleGuest, maxPax: 2 }} actions={null} />
      {/* Goes through /login so the choice survives sign-in; signed-in couples pass straight on. */}
      <UseTemplateBar href={`/login?${new URLSearchParams({ next })}`} />
    </>
  );
}
