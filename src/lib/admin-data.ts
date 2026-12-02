import "server-only";
import { requireAdmin } from "./auth";
import type { CategoryNode } from "./types";

export type AdminCategory = CategoryNode & { sortOrder: number };

/** Kategoritë pa cache, për panelin. */
export async function adminCategories() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("level")
    .order("sort_order")
    .order("name");
  if (error) throw new Error(error.message);

  const nodes = new Map<string, AdminCategory>(
    data.map((c) => [
      c.id,
      {
        id: c.id, parentId: c.parent_id, name: c.name, slug: c.slug, path: c.path,
        level: c.level, description: c.description, imageUrl: c.image_url,
        sortOrder: c.sort_order, children: [],
      },
    ]),
  );
  const tree: AdminCategory[] = [];
  for (const node of nodes.values()) {
    const parent = node.parentId ? nodes.get(node.parentId) : undefined;
    if (parent) parent.children.push(node);
    else tree.push(node);
  }
  return { list: [...nodes.values()], tree };
}
