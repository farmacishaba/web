"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export type MenuGroup = {
  name: string;
  href: string;
  items: { name: string; href: string }[];
};

export type MenuEntry = {
  name: string;
  href: string;
  groups: MenuGroup[];
};

export function MegaMenu({ entries }: { entries: MenuEntry[] }) {
  const [active, setActive] = useState<string | null>(null);
  const close = () => setActive(null);

  return (
    <nav
      aria-label="Kategoritë"
      className="relative border-t border-line"
      onMouseLeave={close}
      onKeyDown={(e) => e.key === "Escape" && close()}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && close()}
    >
      <ul className="container-page flex justify-center gap-2">
        {entries.map((entry) => (
          <li key={entry.href} onMouseEnter={() => setActive(entry.href)}>
            <Link
              href={entry.href}
              onClick={close}
              onFocus={() => setActive(entry.href)}
              aria-expanded={active === entry.href}
              className={`flex items-center gap-1 border-b-2 px-4 py-3 text-sm font-medium ${
                active === entry.href
                  ? "border-primary-strong text-primary-strong"
                  : "border-transparent"
              }`}
            >
              {entry.name}
              <ChevronDown className="size-3.5" aria-hidden />
            </Link>
            {/* Paneli është menjëherë pas linkut, që Tab-i të kalojë brenda tij. */}
            {active === entry.href && (
            <div
              className="absolute inset-x-0 top-full z-40 border-y border-line bg-white shadow-xl"
            >
              <div className="container-page max-h-[70vh] columns-4 gap-8 overflow-y-auto py-6 xl:columns-5">
                {entry.groups.map((group) => (
                  <div key={group.href} className="mb-5 break-inside-avoid">
                    <Link
                      href={group.href}
                      onClick={close}
                      className="text-sm font-semibold text-primary-strong hover:underline"
                    >
                      {group.name}
                    </Link>
                    <ul className="mt-2 space-y-1">
                      {group.items.map((item) => (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={close}
                            className="block text-[13px] leading-5 text-muted hover:text-primary-strong"
                          >
                            {item.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
