import { ContactForm } from "@/components/contact-form";
import { PharmacyCard } from "@/components/pharmacy/pharmacy-card";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

export const metadata = pageMeta({
  title: "Kontakt",
  description: "Na kontaktoni ose vizitoni Farmaci Shaba në Durrës dhe Golem.",
  path: "/kontakt",
});

export default async function Page() {
  const settings = await getSettings();
  return (
    <div className="container-page">
      <Breadcrumbs items={[{ name: "Kontakt" }]} />
      <h1 className="text-2xl font-bold sm:text-3xl">Na kontaktoni</h1>
      <p className="mb-6 mt-2 text-muted">
        Email:{" "}
        <a href={`mailto:${settings.email}`} className="text-primary-strong underline">{settings.email}</a>
        {settings.phone && (
          <>
            {" · "}Telefoni:{" "}
            <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="text-primary-strong underline">{settings.phone}</a>
          </>
        )}
      </p>
      <div className="grid items-start gap-8 lg:grid-cols-2">
        <ContactForm />
        <div className="space-y-4">
          {settings.locations.map((location) => (
            <PharmacyCard key={location.id} location={location} />
          ))}
        </div>
      </div>
    </div>
  );
}
