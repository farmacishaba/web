import "server-only";
import type { MenuEntry } from "@/components/layout/mega-menu";
import { getBrands, getCategoryTree } from "./catalog";

export const categoryHref = (path: string) => `/kategori/${path}`;

/** Menuja kryesore: kategoritë dhe "Markat". */
export async function getMenu(): Promise<MenuEntry[]> {
  const [tree, brands] = await Promise.all([getCategoryTree(), getBrands()]);

  const entries: MenuEntry[] = tree.map((root) => ({
    name: root.name,
    href: categoryHref(root.path),
    groups: root.children.map((group) => ({
      name: group.name,
      href: categoryHref(group.path),
      items: group.children.map((item) => ({
        name: item.name,
        href: categoryHref(item.path),
      })),
    })),
  }));

  entries.push({
    name: "Markat",
    href: "/markat",
    groups: [
      ...tree.map((root) => {
        const inRoot = brands.filter((b) => b.mainCategoryId === root.id);
        // Të zgjedhurat të parat, pastaj sipas alfabetit.
        const top = [...inRoot]
          .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured))
          .slice(0, 8);
        return {
          name: root.name,
          href: `/markat#${root.slug}`,
          items: top.map((b) => ({ name: b.name, href: `/markat/${b.slug}` })),
        };
      }),
      { name: "Të gjitha markat →", href: "/markat", items: [] },
    ],
  });

  return entries;
}
