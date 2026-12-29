"use client";

import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { copy } from "@/lib/copy/id";
import { maxLength } from "@/lib/validation/limits";
import { createWeddingAction } from "./actions";
import { useSave } from "./use-save";

type Props = {
  templates: { id: string; name: string; tagline: string }[];
  selected: string;
};

export function CreateForm({ templates, selected }: Props) {
  const { pending, message, errors, formProps } = useSave(createWeddingAction);
  const people = [
    ["bride", copy.wedding.bride],
    ["groom", copy.wedding.groom],
  ] as const;

  return (
    <form {...formProps} className="grid gap-10">
      <fieldset>
        <legend className="text-xl font-semibold">{copy.design.title}</legend>
        <div className="mt-3 border-t border-line">
          {templates.map((template) => (
            <label key={template.id} className="flex min-h-11 cursor-pointer gap-3 border-b border-line py-3">
              <input
                type="radio"
                name="templateId"
                value={template.id}
                defaultChecked={template.id === selected}
                className="mt-1 size-5 shrink-0 accent-pandan"
              />
              <span>
                <span className="block font-semibold">{template.name}</span>
                <span className="block text-sm text-muted">{template.tagline}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {people.map(([key, title]) => (
        <fieldset key={key} className="grid gap-4">
          <legend className="mb-3 text-xl font-semibold">{title}</legend>
          <TextField
            label={copy.wedding.fullName}
            name={`${key}Name`}
            maxLength={maxLength.name}
            autoComplete="off"
            required
            error={errors[`${key}Name`]}
          />
          <TextField
            label={copy.wedding.nickname}
            name={`${key}Nickname`}
            maxLength={maxLength.nickname}
            autoComplete="off"
            required
            error={errors[`${key}Nickname`]}
          />
        </fieldset>
      ))}

      <div className="grid gap-2">
        {message && (
          <p role="alert" className="font-medium text-danger">
            {message}
          </p>
        )}
        <Button type="submit" pending={pending} pendingLabel={copy.wedding.creating} className="justify-self-start">
          {copy.wedding.create}
        </Button>
      </div>
    </form>
  );
}
