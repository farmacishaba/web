import type { NextRequest } from "next/server";
import { searchProducts } from "@/lib/catalog";

/** Sugjerimet e kërkimit live. */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const query = (params.get("q") ?? "").trim().slice(0, 100);
  if (query.length < 2) return Response.json([]);

  const { items } = await searchProducts({
    query,
    category: params.get("kategoria") || undefined,
    limit: 6,
  });
  return Response.json(items);
}
