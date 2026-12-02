import { notFound } from "next/navigation";
import { CategoryForm } from "@/components/admin/content-forms";
import { PageHeader } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { adminCategories } from "@/lib/admin-data";
import { first } from "@/lib/listing";
import { deleteCategory } from "../../actions/content";

export default async function CategoryPage({
  params,
  searchParams,
}: PageProps<"/admin/kategorite/[id]">) {
  const { id } = await params;
  const query = await searchParams;
  const { list } = await adminCategories();
  const isNew = id === "e-re";
  const category = list.find((c) => c.id === id);
  if (!isNew && !category) notFound();

  const parentId = isNew ? (first(query.prindi) ?? "") : (category!.parentId ?? "");
  const depth = category ? depthOf(category) : 0;
  // Prindi i lejuar: jo vetja ose pasardhësit, dhe pa kaluar 3 nivele.
  const parents = list
    .filter(
      (c) =>
        c.level + depth < 3 &&
        (!category || (c.id !== category.id && !c.path.startsWith(`${category.path}/`))),
    )
    .map((c) => ({
      id: c.id,
      label: c.path
        .split("/")
        .map((_, i, parts) => list.find((x) => x.path === parts.slice(0, i + 1).join("/"))?.name)
        .join(" › "),
    }))
    .sort((a, b) => a.label.localeCompare(b.label, "sq"));

  const siblings = list.filter((c) => (c.parentId ?? "") === parentId);
  const error = first(query.gabim);

  return (
    <>
      <PageHeader title={isNew ? "Kategori e re" : category!.name}>
        {!isNew && (
          <form action={deleteCategory}>
            <input type="hidden" name="id" value={id} />
            <ConfirmButton
              message={`Ta fshij kategorinë “${category!.name}”? Produktet nuk fshihen.`}
              className="btn text-red-700 hover:bg-red-50"
            >
              Fshi kategorinë
            </ConfirmButton>
          </form>
        )}
      </PageHeader>
      {error && (
        <p role="alert" className="mb-4 max-w-2xl rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
          {error === "femije"
            ? "Fshini ose zhvendosni fillimisht nënkategoritë."
            : "Fshirja dështoi."}
        </p>
      )}
      <CategoryForm
        key={`${id}-${parentId}`}
        parents={parents}
        category={{
          id: category?.id ?? "",
          name: category?.name ?? "",
          slug: category?.slug ?? "",
          parentId,
          sortOrder: category?.sortOrder ?? Math.max(0, ...siblings.map((s) => s.sortOrder)) + 1,
          description: category?.description ?? "",
          image: category?.imageUrl ?? "",
        }}
      />
    </>
  );
}

/** Sa nivele ka poshtë vetes (0, 1 ose 2). */
function depthOf(node: { children: { children: unknown[] }[] }): number {
  if (!node.children.length) return 0;
  return node.children.some((c) => c.children.length) ? 2 : 1;
}
