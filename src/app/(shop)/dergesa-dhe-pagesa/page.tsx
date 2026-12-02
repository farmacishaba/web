import Link from "next/link";
import { StaticPage } from "@/components/ui/static-page";
import { formatPrice } from "@/lib/format";
import { pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

export const metadata = pageMeta({
  title: "Dërgesa dhe pagesa",
  description: "Si dërgohen porositë, sa kushton transporti dhe si paguhet te Farmaci Shaba.",
  path: "/dergesa-dhe-pagesa",
});

export default async function Page() {
  const { shippingFee } = await getSettings();
  return (
    <StaticPage title="Dërgesa dhe pagesa">
      <h2>Dërgesë në adresë</h2>
      <p>
        Transporti kushton {formatPrice(shippingFee)}. Pas porosisë ju telefonojmë për
        ta konfirmuar dhe për t&apos;ju njoftuar se kur do të mbërrijë.
      </p>
      <h2>Tërheqje në farmaci</h2>
      <p>
        Tërheqja në Durrës ose Golem është falas. Prisni telefonatën ose njoftimin tonë
        se porosia është gati, pastaj ejani gjatë orarit të punës.{" "}
        <Link href="/farmacite-tona">Adresat dhe oraret</Link>.
      </p>
      <h2>Pagesa</h2>
      <p>
        Paguani vetëm me para në dorë (cash): te korrieri kur merrni porosinë, ose në
        farmaci kur e tërhiqni. Nuk kërkojmë asnjë pagesë paraprake dhe asnjë të dhënë
        bankare.
      </p>
      <h2>Kontrollimi i porosisë</h2>
      <p>
        Kontrolloni paketën në momentin e marrjes. Nëse diçka mungon ose është dëmtuar,
        na <Link href="/kontakt">kontaktoni</Link> menjëherë.
      </p>
    </StaticPage>
  );
}
