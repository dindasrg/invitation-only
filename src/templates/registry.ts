import type { TemplateDefinition } from "./types";

export const templates: Record<string, TemplateDefinition> = {
  melati: {
    id: "melati",
    name: "Melati",
    tagline: "Malam yang khidmat, berhias roncean melati.",
    load: () => import("./melati"),
  },
};

export function getTemplate(id: string): TemplateDefinition | undefined {
  return Object.hasOwn(templates, id) ? templates[id] : undefined;
}
