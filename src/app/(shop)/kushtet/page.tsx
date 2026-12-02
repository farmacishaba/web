import Link from "next/link";
import { StaticPage } from "@/components/ui/static-page";
import { business } from "@/config/business";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Kushtet e përdorimit",
  description: "Kushtet për përdorimin e website-it dhe porositë online te Farmaci Shaba.",
  path: "/kushtet",
});

export default function Page() {
  return (
    <StaticPage title="Kushtet e përdorimit">
      <p>
        Duke përdorur {business.domain} dhe duke dërguar një porosi, pranoni kushtet e
        mëposhtme.
      </p>
      <h2>Porositë</h2>
      <p>
        Porosia konsiderohet e pranuar pasi ta konfirmojmë me telefon. Mund ta refuzojmë
        ose ndryshojmë një porosi nëse produkti nuk është i disponueshëm ose ka gabim në
        çmim, duke ju njoftuar paraprakisht.
      </p>
      <h2>Çmimet dhe pagesa</h2>
      <p>
        Çmimet janë në Lekë. Pagesa bëhet me para në dorë, në dorëzim ose në farmaci.
        Shihni <Link href="/dergesa-dhe-pagesa">Dërgesa dhe pagesa</Link>.
      </p>
      <h2>Informacioni për produktet</h2>
      <p>
        Përshkrimet janë informuese dhe nuk zëvendësojnë këshillën e mjekut ose
        farmacistit. Lexoni gjithmonë udhëzimet në paketim. Website-i nuk shet barna me
        recetë.
      </p>
      <h2>Kthimet</h2>
      <p>
        Zbatohet <Link href="/kthimet">politika e kthimeve</Link>.
      </p>
      <h2>Ndryshimet</h2>
      <p>
        Këto kushte mund të përditësohen. Versioni në fuqi është ai i publikuar në këtë
        faqe.
      </p>
    </StaticPage>
  );
}
