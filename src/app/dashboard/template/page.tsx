import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { previewVersion } from "@/features/wedding/preview-version";
import { TemplatePicker } from "@/features/wedding/template-picker";
import { copy } from "@/lib/copy/id";
import { listEvents } from "@/lib/data/couple/events";
import { getWedding } from "@/lib/data/couple/wedding";
import { getTemplate, getTemplateOrDefault, templates } from "@/templates/registry";

export const metadata: Metadata = { title: copy.design.title, robots: { index: false } };

export default async function Design({ searchParams }: PageProps<"/dashboard/template">) {
  const wedding = await getWedding();
  if (!wedding) redirect("/dashboard");
  const events = await listEvents();
  const { template: requested } = await searchParams;
  const current = getTemplateOrDefault(wedding.templateId).id;
  const initial = (typeof requested === "string" && getTemplate(requested)?.id) || current;

  return (
    <>
      <h1 className="text-headline font-bold">{copy.design.title}</h1>
      <p className="mt-3 mb-8 text-muted">{copy.design.intro}</p>
      <TemplatePicker
        templates={Object.values(templates).map(({ id, name, tagline }) => ({ id, name, tagline }))}
        current={current}
        initial={initial}
        version={previewVersion(wedding, events)}
        published={wedding.status === "published"}
      />
    </>
  );
}
