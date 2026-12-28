"use client";

type Props = {
  target: string; // id of the first section after the cover
  /** How long the reveal plays before scrolling on. */
  delay: number;
  className?: string;
  children: React.ReactNode;
};

/**
 * A plain anchor, so it works without JavaScript. With it, marks the enclosing
 * [data-cover] as open (the template animates from that) and then scrolls.
 */
export function OpenButton({ target, delay, className, children }: Props) {
  return (
    <a
      href={`#${target}`}
      className={className}
      onClick={(e) => {
        const section = document.getElementById(target);
        if (!section) return;
        e.preventDefault();
        e.currentTarget.closest("[data-cover]")?.setAttribute("data-open", "");
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        setTimeout(
          () => {
            section.scrollIntoView({ behavior: still ? "instant" : "smooth" });
            section.focus({ preventScroll: true });
          },
          still ? 150 : delay,
        );
      }}
    >
      {children}
    </a>
  );
}
