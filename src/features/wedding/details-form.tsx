"use client";

import { TextAreaField, TextField } from "@/components/ui/field";
import { copy } from "@/lib/copy/id";
import { maxLength } from "@/lib/validation/limits";
import { saveDetails } from "./actions";
import { SaveBar } from "./save-bar";
import { useSave } from "./use-save";

export type Details = {
  brideName: string;
  brideNickname: string;
  brideParents: string | null;
  groomName: string;
  groomNickname: string;
  groomParents: string | null;
  openingText: string | null;
  additionalInfo: string | null;
};

export function DetailsForm({ initial, published }: { initial: Details; published: boolean }) {
  const { errors, formProps, ...state } = useSave(saveDetails);
  const field = (name: keyof Details) => ({
    name,
    defaultValue: initial[name] ?? "",
    error: errors[name],
    autoComplete: "off",
  });
  const people = [
    ["bride", copy.wedding.bride],
    ["groom", copy.wedding.groom],
  ] as const;

  return (
    <form {...formProps} className="grid gap-10">
      {people.map(([key, title]) => (
        <fieldset key={key} className="grid gap-4">
          <legend className="mb-3 text-xl font-semibold">{title}</legend>
          <TextField label={copy.wedding.fullName} maxLength={maxLength.name} required {...field(`${key}Name`)} />
          <TextField
            label={copy.wedding.nickname}
            maxLength={maxLength.nickname}
            required
            {...field(`${key}Nickname`)}
          />
          <TextField
            label={`${copy.wedding.parents} (${copy.wedding.optional.toLowerCase()})`}
            hint={copy.wedding.parentsHint}
            maxLength={maxLength.parents}
            {...field(`${key}Parents`)}
          />
        </fieldset>
      ))}

      <fieldset className="grid gap-4">
        <legend className="mb-3 text-xl font-semibold">{copy.wedding.texts}</legend>
        <TextAreaField
          label={`${copy.wedding.openingText} (${copy.wedding.optional.toLowerCase()})`}
          maxLength={maxLength.openingText}
          {...field("openingText")}
        />
        <TextAreaField
          label={`${copy.wedding.additionalInfo} (${copy.wedding.optional.toLowerCase()})`}
          hint={copy.wedding.additionalInfoHint}
          maxLength={maxLength.additionalInfo}
          {...field("additionalInfo")}
        />
      </fieldset>

      <SaveBar {...state} published={published} />
    </form>
  );
}
