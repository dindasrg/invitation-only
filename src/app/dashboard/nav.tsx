"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { copy } from "@/lib/copy/id";

const links = [
  ["/dashboard", copy.dashboard.overview],
  ["/dashboard/details", copy.dashboard.details],
  ["/dashboard/events", copy.dashboard.events],
  ["/dashboard/photos", copy.dashboard.photos],
  ["/dashboard/template", copy.dashboard.design],
  ["/dashboard/guests", copy.dashboard.guests],
  ["/dashboard/responses", copy.dashboard.responses],
];

/** Bottom tabs on phones, a left menu on wider screens. */
export function DashboardNav() {
  const path = usePathname();
  return (
    <nav
      aria-label={copy.dashboard.nav}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:static md:w-44 md:shrink-0 md:border-0 md:bg-transparent md:pt-12 md:pl-6"
    >
      <ul className="flex md:sticky md:top-6 md:flex-col">
        {links.map(([href, label]) => (
          <li key={href} className="flex-auto px-0.5 md:flex-none md:px-0">
            <Link
              href={href}
              aria-current={path === href ? "page" : undefined}
              className="flex min-h-14 items-center justify-center text-xs font-semibold min-[360px]:text-sm text-muted aria-[current=page]:text-pandan aria-[current=page]:underline aria-[current=page]:underline-offset-8 md:min-h-11 md:justify-start md:text-base"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
