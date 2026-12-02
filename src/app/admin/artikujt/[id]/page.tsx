import { notFound } from "next/navigation";
import { PostForm } from "@/components/admin/content-forms";
import { PageHeader } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { requireAdmin } from "@/lib/auth";
import { deletePost } from "../../actions/content";

export default async function PostPage({ params }: PageProps<"/admin/artikujt/[id]">) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  const isNew = id === "i-ri";
  if (!isNew && !/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const result = isNew
    ? null
    : await supabase.from("posts").select("*").eq("id", id).maybeSingle();
  const post = result?.data;
  if (!isNew && !post) notFound();

  return (
    <>
      <PageHeader title={isNew ? "Artikull i ri" : "Ndrysho artikullin"}>
        {!isNew && (
          <form action={deletePost}>
            <input type="hidden" name="id" value={id} />
            <ConfirmButton message={`Ta fshij “${post!.title}”?`} className="btn text-red-700 hover:bg-red-50">
              Fshi artikullin
            </ConfirmButton>
          </form>
        )}
      </PageHeader>
      <PostForm
        key={id}
        post={{
          id: post?.id ?? "",
          title: post?.title ?? "",
          excerpt: post?.excerpt ?? "",
          content: post?.content ?? "",
          image: post?.image_url ?? "",
          published: post?.published ?? false,
          publishedAt: post?.published_at ?? "",
        }}
      />
    </>
  );
}
