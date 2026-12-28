import { Hanken_Grotesk, Rozha_One } from "next/font/google";

// preload is off so a page only downloads the fonts of the template it shows.
const rozha = Rozha_One({
  variable: "--font-rozha",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

/** Lasem red, sea teal, shell pink and cloth white. */
export const root = `${rozha.variable} ${hanken.variable} overflow-x-clip bg-(--inv-bg) text-lg text-(--inv-ink) [--p-red:#c8373a] [--p-teal:#0f5c6e] [--p-shell:#f3d3c8] [--p-cloth:#fffbf3] [--inv-accent:var(--p-red)] [--inv-bg:var(--p-cloth)] [--inv-body:var(--font-hanken),sans-serif] [--inv-display:var(--font-rozha),serif] [--inv-ink:var(--p-teal)] [--inv-line:rgb(15_92_110/0.35)] [--inv-radius:2px] font-(family-name:--inv-body)`;

/** Colour blocks. Each resets the variables the kit reads. */
export const bands = {
  red: "bg-(--p-red) text-(--p-cloth) [--inv-accent:var(--p-cloth)] [--inv-ink:var(--p-cloth)]",
  teal: "bg-(--p-teal) text-(--p-cloth) [--inv-accent:var(--p-shell)] [--inv-ink:var(--p-cloth)]",
  shell: "bg-(--p-shell) text-(--p-teal) [--inv-accent:var(--p-teal)] [--inv-ink:var(--p-teal)]",
};

export const display = "font-(family-name:--inv-display)";
export const column = "mx-auto w-full max-w-[40rem] px-6";
