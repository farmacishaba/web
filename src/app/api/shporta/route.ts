import type { NextRequest } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Çmimet dhe gjendja aktuale e produkteve në shportë (pa cache). */
export async function GET(request: NextRequest) {
  const ids = (request.nextUrl.searchParams.get("ids") ?? "")
    .split(",")
    .filter((id) => UUID.test(id))
    .slice(0, 50);
  if (!ids.length) return Response.json([]);

  const { data, error } = await createPublicClient()
    .from("products")
    .select("id, slug, name, price, in_stock, images")
    .in("id", ids)
    .eq("is_active", true);
  if (error) return Response.json({ message: "Gabim" }, { status: 502 });

  return Response.json(
    data.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      price: p.price,
      inStock: p.in_stock,
      image: p.images?.[0] ?? null,
    })),
  );
}
