import { Archivo, Newsreader } from "next/font/google";

// preload is off so a page only downloads the fonts of the template it shows.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
  preload: false,
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
  preload: false,
});

/**
 * White, ink and butter. Butter is only ever a background (--inv-mark): as text
 * on white it would be unreadable, so the kit's accent is ink.
 */
export const root = `${archivo.variable} ${newsreader.variable} overflow-x-clip bg-(--inv-bg) text-lg text-(--inv-ink) [--inv-accent:#121212] [--inv-bg:#fbfbfa] [--inv-body:var(--font-newsreader),serif] [--inv-display:var(--font-archivo),sans-serif] [--inv-ink:#121212] [--inv-line:rgb(18_18_18/0.25)] [--inv-mark:#f1e27a] [--inv-radius:0px] font-(family-name:--inv-body)`;

/** Archivo at its expanded width. */
export const display = "font-(family-name:--inv-display) [font-stretch:125%]";
/** 6 columns on phones, 12 on wide screens. */
export const grid = "mx-auto grid w-full max-w-6xl grid-cols-6 gap-x-3 px-5 lg:grid-cols-12 lg:gap-x-6";
