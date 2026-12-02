import { StaticPage } from "@/components/ui/static-page";
import { business } from "@/config/business";
import { pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

export const metadata = pageMeta({
  title: "Politika e privatësisë",
  description: "Cilat të dhëna mbledh Farmaci Shaba, pse dhe si mbrohen.",
  path: "/privatesia",
});

export default async function Page() {
  const { email } = await getSettings();
  return (
    <StaticPage title="Politika e privatësisë">
      <p>
        {business.name} i trajton të dhënat tuaja personale me kujdes dhe vetëm për aq
        sa duhet për të kryer porosinë dhe për t&apos;ju shërbyer.
      </p>
      <h2>Të dhënat që mbledhim</h2>
      <ul>
        <li>Emri, mbiemri, telefoni, email-i dhe adresa e dërgesës.</li>
        <li>Produktet e porositura dhe historiku i porosive.</li>
        <li>Të dhënat e llogarisë, nëse regjistroheni. Fjalëkalimi ruhet i koduar.</li>
        <li>Mesazhet që na dërgoni nga formulari i kontaktit.</li>
      </ul>
      <h2>Pse i përdorim</h2>
      <p>
        Për të përgatitur, konfirmuar dhe dorëzuar porosinë, për t&apos;ju kontaktuar dhe
        për të përmbushur detyrimet ligjore. Nuk i shesim të dhënat tuaja.
      </p>
      <h2>Me kë ndahen</h2>
      <p>
        Me korrierin (për dërgesën) dhe me ofruesit teknikë që mbajnë website-in,
        databazën dhe dërgimin e email-eve.
      </p>
      <h2>Cookies</h2>
      <p>
        Përdorim vetëm cookies dhe hapësirën e shfletuesit të nevojshme për shportën,
        hyrjen në llogari dhe porosinë. Hartat e Google në faqen e farmacive mund të
        vendosin cookies të vetat.
      </p>
      <h2>Të drejtat tuaja</h2>
      <p>
        Sipas legjislacionit shqiptar për mbrojtjen e të dhënave personale, mund të
        kërkoni t&apos;i shihni, korrigjoni ose fshini të dhënat tuaja. Na shkruani te{" "}
        <a href={`mailto:${email}`}>{email}</a>.
      </p>
    </StaticPage>
  );
}
