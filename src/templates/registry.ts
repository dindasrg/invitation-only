import type { TemplateDefinition } from "./types";

export const templates: Record<string, TemplateDefinition> = {
  melati: {
    id: "melati",
    name: "Melati",
    tagline: "Malam yang khidmat, berhias roncean melati.",
    load: () => import("./melati"),
  },
  pesisir: {
    id: "pesisir",
    name: "Pesisir",
    tagline: "Siang yang meriah, berwarna batik pesisir utara.",
    load: () => import("./pesisir"),
  },
  ruang: {
    id: "ruang",
    name: "Ruang",
    tagline: "Serupa halaman majalah, dipimpin oleh foto.",
    load: () => import("./ruang"),
  },
};

export const defaultTemplateId = "melati";

/** For stored choices: a template that no longer exists falls back to the default. */
export function getTemplateOrDefault(id: string): TemplateDefinition {
  return getTemplate(id) ?? templates[defaultTemplateId];
}

export function getTemplate(id: string): TemplateDefinition | undefined {
  return Object.hasOwn(templates, id) ? templates[id] : undefined;
}
