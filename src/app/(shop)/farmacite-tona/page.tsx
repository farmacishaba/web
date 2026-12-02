import { PharmacyCard } from "@/components/pharmacy/pharmacy-card";
import { BusinessSchema } from "@/components/seo/business-schema";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

export const metadata = pageMeta({
  title: "Farmacitë tona në Durrës dhe Golem",
  description:
    "Adresat, oraret, telefonat dhe harta e dy pikave të Farmaci Shaba në Durrës dhe Golem.",
  path: "/farmacite-tona",
});

export default async function PharmaciesPage() {
  const { locations } = await getSettings();
  return (
    <div className="container-page">
      <BusinessSchema />
      <Breadcrumbs items={[{ name: "Farmacitë tona" }]} />
      <h1 className="mb-6 text-2xl font-bold sm:text-3xl">Farmacitë tona</h1>
      <div className="grid gap-5 lg:grid-cols-2">
        {locations.map((location) => (
          <PharmacyCard key={location.id} location={location} map />
        ))}
      </div>
    </div>
  );
}
