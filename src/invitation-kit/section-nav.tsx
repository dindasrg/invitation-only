import { copy } from "@/lib/copy/id";

/** Sits after the cover in the page flow, so it appears once the cover is passed. */
export function SectionNav({ className = "" }: { className?: string }) {
  const links = [
    ["acara", copy.invitation.navEvents],
    ["lokasi", copy.invitation.navLocation],
    ["rsvp", copy.invitation.navRsvp],
  ];
  return (
    <nav className={`sticky top-0 z-20 border-b border-(--inv-line) bg-(--inv-bg) ${className}`}>
      <ul className="mx-auto flex max-w-[35rem] justify-around">
        {links.map(([id, label]) => (
          <li key={id}>
            <a href={`#${id}`} className="block px-5 py-4 text-base text-(--inv-ink) hover:text-(--inv-accent)">
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
