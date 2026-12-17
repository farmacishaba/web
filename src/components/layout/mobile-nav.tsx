"use client";

import { ChevronDown, House, LayoutGrid, Menu, Search, ShoppingCart, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { useCart } from "@/lib/cart";
import { Drawer } from "../ui/drawer";
import type { MenuEntry } from "./mega-menu";
import { SearchBox } from "./search-box";

// Gjendja e menusë ndahet mes hamburger-it dhe butonit "Kategoritë" poshtë.
let menuOpen = false;
const listeners = new Set<() => void>();
function setMenuOpen(value: boolean) {
  menuOpen = value;
  listeners.forEach((listener) => listener());
}
function useMenuOpen() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => menuOpen,
    () => false,
  );
}

export function MobileMenu({ entries }: { entries: MenuEntry[] }) {
  const open = useMenuOpen();
  const close = () => setMenuOpen(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setMenuOpen(true)}
        aria-label="Hap menunë"
        className="-ml-2 p-2"
      >
        <Menu className="size-6" aria-hidden />
      </button>
      <Drawer open={open} onClose={close} title="Kategoritë">
        {open && (
        <ul className="divide-y divide-line">
          {entries.map((entry) => (
            <li key={entry.href}>
              <Accordion label={entry.name}>
                <Link href={entry.href} onClick={close} className="block px-4 py-2 text-sm font-medium text-primary-strong">
                  Shiko të gjitha
                </Link>
                {entry.groups.map((group) =>
                  group.items.length ? (
                    <Accordion key={group.href} label={group.name} nested>
                      <Link href={group.href} onClick={close} className="block py-2 pl-10 pr-4 text-sm font-medium text-primary-strong">
                        Të gjitha
                      </Link>
                      {group.items.map((item) => (
                        <Link key={item.href} href={item.href} onClick={close} className="block py-2 pl-10 pr-4 text-sm text-muted">
                          {item.name}
                        </Link>
                      ))}
                    </Accordion>
                  ) : (
                    <Link key={group.href} href={group.href} onClick={close} className="block py-2.5 pl-7 pr-4 text-sm">
                      {group.name}
                    </Link>
                  ),
                )}
              </Accordion>
            </li>
          ))}
          <li>
            <Link href="/farmacite-tona" onClick={close} className="block px-4 py-3 font-medium">
              Farmacitë tona
            </Link>
          </li>
        </ul>
        )}
      </Drawer>
    </>
  );
}

function Accordion({ label, nested, children }: { label: string; nested?: boolean; children: React.ReactNode }) {
  return (
    <details className="group/acc [&[open]>summary>svg]:rotate-180">
      <summary
        className={`flex cursor-pointer list-none items-center justify-between pr-4 [&::-webkit-details-marker]:hidden ${
          nested ? "py-2.5 pl-7 text-sm" : "py-3 pl-4 font-medium"
        }`}
      >
        {label}
        <ChevronDown className="size-4 shrink-0 transition-transform" aria-hidden />
      </summary>
      <div className="pb-1">{children}</div>
    </details>
  );
}

export function MobileSearch() {
  const pathname = usePathname();
  // Mbetet i hapur vetëm në faqen ku u hap.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpenOn(open ? null : pathname)}
        aria-label="Kërko"
        aria-expanded={open}
        className="p-2"
      >
        <Search className="size-6" aria-hidden />
      </button>
      {open && (
        <div className="absolute inset-x-0 top-full z-50 border-b border-line bg-white p-3 shadow-lg">
          <SearchBox autoFocus />
        </div>
      )}
    </>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  const { count } = useCart();
  const itemClass = (active: boolean) =>
    `flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${
      active ? "text-primary-strong" : "text-muted"
    }`;
  const link = (href: string, label: string, Icon: typeof House, badge?: number) => {
    const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
    return (
      <Link href={href} className={itemClass(active)} aria-current={active ? "page" : undefined}>
        <span className="relative">
          <Icon className="size-5" aria-hidden />
          {!!badge && (
            <span className="absolute -right-2.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] text-on-primary">
              {badge}
            </span>
          )}
        </span>
        {label}
      </Link>
    );
  };

  return (
    <nav
      aria-label="Navigimi kryesor"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {link("/", "Faqja Kryesore", House)}
      <button type="button" onClick={() => setMenuOpen(true)} className={itemClass(pathname.startsWith("/kategori"))}>
        <LayoutGrid className="size-5" aria-hidden />
        Kategoritë
      </button>
      {link("/llogaria", "Llogaria", User)}
      {link("/shporta", "Shporta", ShoppingCart, count)}
    </nav>
  );
}
