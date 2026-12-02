import Link from "next/link";
import { StaticPage } from "@/components/ui/static-page";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Politika e kthimeve",
  description: "Kur dhe si mund të ktheni ose ndërroni një produkt të blerë te Farmaci Shaba.",
  path: "/kthimet",
});

export default function Page() {
  return (
    <StaticPage title="Politika e kthimeve">
      <p>
        Nëse keni marrë një produkt të gabuar, të dëmtuar ose me afat të skaduar, e
        ndërrojmë ose ju kthejmë shumën e paguar.
      </p>
      <h2>Kushtet për kthim</h2>
      <ul>
        <li>Njoftimi bëhet brenda 14 ditëve nga marrja e porosisë.</li>
        <li>Produkti duhet të jetë i pahapur, i papërdorur dhe në paketimin origjinal.</li>
        <li>Duhet të tregoni numrin e porosisë.</li>
      </ul>
      <h2>Produkte që nuk kthehen</h2>
      <p>
        Për arsye higjiene dhe sigurie, nuk pranohen kthime për barna, produkte të
        hapura, produkte intime, ushqime për bebe dhe produkte që kërkojnë kushte të
        veçanta ruajtjeje, përveç kur janë me defekt.
      </p>
      <h2>Si të bëni kthimin</h2>
      <p>
        Na <Link href="/kontakt">kontaktoni</Link> ose sillni produktin në një nga{" "}
        <Link href="/farmacite-tona">farmacitë tona</Link>.
      </p>
    </StaticPage>
  );
}
