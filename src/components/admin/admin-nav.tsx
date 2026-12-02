"use client";

import {
  FileText, FolderTree, LayoutDashboard, Package, Settings, ShoppingBag, Tag,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  ["/admin", "Paneli", LayoutDashboard],
  ["/admin/porosite", "Porositë", ShoppingBag],
  ["/admin/produktet", "Produktet", Package],
  ["/admin/kategorite", "Kategoritë", FolderTree],
  ["/admin/markat", "Markat", Tag],
  ["/admin/artikujt", "Artikujt", FileText],
  ["/admin/cilesimet", "Cilësimet", Settings],
] as const;

export function AdminNav() {
  const pathname = usePathname();
  return (
    <ul className="scrollbar-none flex gap-1 overflow-x-auto px-3 py-2 lg:flex-col lg:p-3">
      {links.map(([href, label, Icon]) => {
        const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <li key={href} className="shrink-0">
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium ${
                active ? "bg-primary text-on-primary" : "text-muted hover:bg-primary-light hover:text-primary-strong"
              }`}
            >
              <Icon className="size-4" aria-hidden />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
