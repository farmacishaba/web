import { cacheLife, cacheTag } from "next/cache";
import { organizationSchema, pharmacySchema } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { JsonLd } from "./json-ld";

/** `Organization` dhe një `Pharmacy` për çdo pikë. */
export async function BusinessSchema() {
  "use cache";
  cacheLife("hours");
  cacheTag("settings");

  const settings = await getSettings();
  const year = new Date().getFullYear();
  return (
    <>
      <JsonLd data={organizationSchema(settings)} />
      {settings.locations.map((location) => (
        <JsonLd key={location.id} data={pharmacySchema(location, settings, year)} />
      ))}
    </>
  );
}
