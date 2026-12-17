import type { Metadata } from "next";
import { HeroForm, HomeCardsForm } from "@/components/admin/home-forms";
import { PageHeader } from "@/components/admin/ui";
import { adminCategories } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";
import { DEFAULT_HERO, defaultCategoryPhotos, type HomeCard } from "@/lib/home";

export const metadata: Metadata = { title: "Faqja Kryesore" };

export default async function HomeSettingsPage() {
  const { supabase } = await requireAdmin();
  const [{ list }, saved] = await Promise.all([
    adminCategories(),
    supabase.from("settings").select("key, value").in("key", ["hero", "home_categories"]),
  ]);
  const value = Object.fromEntries((saved.data ?? []).map((r) => [r.key, r.value]));
  const hero: string = typeof value.hero?.url === "string" ? value.hero.url : DEFAULT_HERO;

  const names = new Map(list.map((c) => [c.path, c.name]));
  const categories = list
    .map((c) => ({
      id: c.id,
      name: c.name,
      // "Dermokozmetikë › Fytyra › Serume"
      label: c.path.split("/").map((_, i, parts) => names.get(parts.slice(0, i + 1).join("/"))).join(" › "),
      defaultImage: c.imageUrl ?? defaultCategoryPhotos[c.path]?.src ?? null,
    }))
    .sort((a, b) => a.label.localeCompare(b.label, "sq"));

  const customized = Array.isArray(value.home_categories);
  const cards: HomeCard[] = customized
    ? value.home_categories
    : list.filter((c) => c.level === 1).map((c) => ({ categoryId: c.id, title: "", image: "" }));

  return (
    <>
      <PageHeader title="Faqja Kryesore" />

      <section className="mb-10">
        <h2 className="mb-1 text-lg font-semibold">Banneri</h2>
        <p className="mb-4 max-w-2xl text-sm text-muted">
          Fotoja ose videoja e madhe në krye të Faqes Kryesore. Teksti dhe butonat mbeten sipër saj.
        </p>
        <HeroForm initial={hero} />
      </section>

      <section>
        <h2 className="mb-1 text-lg font-semibold">Kategoritë kryesore</h2>
        <p className="mb-4 max-w-2xl text-sm text-muted">
          Kartat poshtë bannerit. Zgjidhni çdo kategori ose nënkategori, ndryshoni emrin ose
          foton, rendisni ose shtoni karta (deri në 8). Kategoritë në menu nuk ndryshojnë.
        </p>
        <HomeCardsForm initial={cards} categories={categories} customized={customized} />
      </section>
    </>
  );
}
