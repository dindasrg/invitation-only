import { Alegreya_Sans, Bellefair } from "next/font/google";

// preload is off so a page only downloads the fonts of the template it shows.
const bellefair = Bellefair({
  variable: "--font-bellefair",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const alegreya = Alegreya_Sans({
  variable: "--font-alegreya",
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

/** Night indigo, jasmine, leaf and antique gold. */
export const root = `${bellefair.variable} ${alegreya.variable} overflow-x-clip bg-(--inv-bg) text-lg text-(--inv-ink) [--inv-accent:#c9a45c] [--inv-bg:#161d33] [--inv-body:var(--font-alegreya),sans-serif] [--inv-display:var(--font-bellefair),serif] [--inv-ink:#f5f3ea] [--inv-leaf:#7e9a78] [--inv-line:rgb(245_243_234/0.25)] [--inv-radius:8px] font-(family-name:--inv-body)`;

/** The lighter section, for reading and typing. */
export const light =
  "bg-(--inv-bg) text-(--inv-ink) [--inv-accent:#76571c] [--inv-bg:#f5f3ea] [--inv-ink:#161d33] [--inv-line:rgb(22_29_51/0.35)]";

export const display = "font-(family-name:--inv-display)";
