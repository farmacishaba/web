import type { Metadata } from "next";
import { HomeCategoryForm } from "@/components/admin/home-category-form";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { defaultCategoryPhotos } from "@/lib/home";

export const metadata: Metadata = { title: "Faqja kryesore" };

export default async function HomeSettingsPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, path, image_url")
    .eq("level", 1)
    .order("sort_order");
  if (error) throw new Error(error.message);

  return (
    <>
      <PageHeader title="Faqja kryesore" />
      <p className="-mt-2 mb-5 max-w-2xl text-sm text-muted">
        Këto janë 4 kartat e “Kategoritë kryesore” në ballinë. Ndryshoni emrin ose vendosni
        linkun e një fotoje nga Cloudinary. Emri ndryshon edhe në menu.
      </p>
      <ul className="grid max-w-5xl gap-4 md:grid-cols-2">
        {data.map((c) => (
          <li key={c.id}>
            <HomeCategoryForm
              category={{ id: c.id, name: c.name, image: c.image_url ?? "" }}
              defaultPhoto={defaultCategoryPhotos[c.path]?.src}
            />
          </li>
        ))}
      </ul>
    </>
  );
}
