import Link from "next/link";
import { StaticPage } from "@/components/ui/static-page";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Rreth nesh",
  description: "Njihuni me Farmaci Shaba, farmacia juaj në Durrës dhe Golem.",
  path: "/rreth-nesh",
});

export default function Page() {
  return (
    <StaticPage title="Rreth nesh">
      <p>
        Farmaci Shaba është farmacia juaj në Durrës dhe Golem. Qëllimi ynë është që çdo
        klient të gjejë produktin e duhur dhe të marrë këshillën që i nevojitet, në
        farmaci ose online.
      </p>
      <h2>Çfarë ofrojmë</h2>
      <ul>
        <li>Dermokozmetikë nga marka të njohura</li>
        <li>Produkte për nënën dhe fëmijën</li>
        <li>Suplemente dhe vitamina</li>
        <li>Produkte farmaceutike pa recetë</li>
      </ul>
      <h2>Këshilla nga farmacisti</h2>
      <p>
        Nëse nuk jeni të sigurt se cili produkt ju përshtatet, na vizitoni ose na
        kontaktoni. Stafi ynë ju ndihmon të zgjidhni me kujdes.
      </p>
      <p>
        <Link href="/farmacite-tona">Shikoni farmacitë tona</Link> ose{" "}
        <Link href="/kontakt">na shkruani</Link>.
      </p>
    </StaticPage>
  );
}
