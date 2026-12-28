"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { buttonClass } from "@/components/ui/button";
import { copy } from "@/lib/copy/id";

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

/** Stays out of the way of the cover, and appears once the visitor scrolls past it. */
export function UseTemplateBar({ href }: { href: string }) {
  const shown = useSyncExternalStore(
    subscribe,
    () => window.scrollY > window.innerHeight * 0.6,
    () => false,
  );
  if (!shown) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex justify-center px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
      <Link href={href} className={buttonClass("primary", "shadow-raised")}>
        {copy.design.useDemo}
      </Link>
    </div>
  );
}
