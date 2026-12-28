"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { copy } from "@/lib/copy/id";
import { switchTemplate } from "./actions";

type Props = {
  templates: { id: string; name: string; tagline: string }[];
  current: string;
  initial: string;
  /** Changes when the content does, so the frame reloads. */
  version: string;
  published: boolean;
};

export function TemplatePicker({ templates, current, initial, version, published }: Props) {
  const [selected, setSelected] = useState(initial);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function apply() {
    startTransition(async () => {
      try {
        const result = await switchTemplate(selected);
        setStatus({ ok: result.ok, message: result.ok ? copy.design.applied : result.message });
      } catch {
        setStatus({ ok: false, message: copy.wedding.saveFailed });
      }
    });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_390px] lg:items-start">
      <div>
        <fieldset className="border-t border-line">
          <legend className="sr-only">{copy.design.title}</legend>
          {templates.map((template) => (
            <label key={template.id} className="flex cursor-pointer gap-3 border-b border-line py-3">
              <input
                type="radio"
                name="template"
                checked={selected === template.id}
                onChange={() => {
                  setSelected(template.id);
                  setStatus(null);
                }}
                className="mt-1 size-5 shrink-0 accent-pandan"
              />
              <span>
                <span className="block font-semibold">{template.name}</span>
                <span className="block text-sm text-muted">{template.tagline}</span>
                {current === template.id && (
                  <span className="block text-sm font-semibold text-pandan">{copy.design.current}</span>
                )}
              </span>
            </label>
          ))}
        </fieldset>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button onClick={apply} pending={pending} pendingLabel={copy.design.applying} disabled={selected === current}>
            {copy.design.use}
          </Button>
          {published && <p className="text-sm text-muted">{copy.wedding.liveNote}</p>}
        </div>
        <p role="status" className={`mt-3 font-medium ${status?.ok === false ? "text-danger" : ""}`}>
          {status?.message}
        </p>
      </div>
      <iframe
        key={`${selected}-${version}`}
        src={`/preview?template=${selected}`}
        title={copy.wedding.previewTitle}
        className="mx-auto h-[max(40rem,75dvh)] w-full max-w-[390px] border-0 shadow-raised"
      />
    </div>
  );
}
