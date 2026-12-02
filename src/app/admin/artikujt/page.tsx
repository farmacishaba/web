import type { Metadata } from "next";
import Link from "next/link";
import { Empty, PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/orders";

export const metadata: Metadata = { title: "Artikujt" };

export default async function PostsPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("posts")
    .select("id, title, published, created_at")
    .order("created_at", { ascending: false });

  return (
    <>
      <PageHeader title="Artikujt">
        <Link href="/admin/artikujt/i-ri" className="btn btn-primary">Shto artikull</Link>
      </PageHeader>
      {!data?.length ? (
        <Empty>Nuk ka artikuj. Seksioni i këshillave shfaqet në ballinë vetëm kur publikoni të parin.</Empty>
      ) : (
        <ul className="max-w-3xl space-y-2">
          {data.map((post) => (
            <li key={post.id}>
              <Link href={`/admin/artikujt/${post.id}`} className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4 text-sm hover:border-primary-strong">
                <span>
                  <span className="font-medium">{post.title}</span>
                  <span className="block text-xs text-muted">{formatDate(post.created_at, false)}</span>
                </span>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${post.published ? "bg-secondary-light text-accent" : "bg-surface text-muted"}`}>
                  {post.published ? "Publikuar" : "Draft"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
