import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { formatPrice } from "@/lib/format";
import { pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

export const metadata = pageMeta({
  title: "Pyetje të shpeshta",
  description: "Përgjigje për porositë, dërgesën, pagesën dhe llogarinë te Farmaci Shaba.",
  path: "/pyetje-te-shpeshta",
});

export default async function Page() {
  const { shippingFee } = await getSettings();
  const questions = [
    ["A më duhet llogari për të porositur?", "Jo. Mund të porosisni si vizitor. Me llogari ruani adresat dhe shihni porositë tuaja."],
    ["Si e di që porosia u pranua?", "Pas dërgimit shfaqet numri i porosisë. Nëse keni dhënë email, merrni edhe një konfirmim. Ne ju telefonojmë për ta konfirmuar."],
    ["Sa kushton dërgesa?", `Dërgesa në adresë kushton ${formatPrice(shippingFee)}. Tërheqja në farmaci është falas.`],
    ["Si mund të paguaj?", "Vetëm me para në dorë: në dorëzim ose në farmaci."],
    ["A shitni barna me recetë?", "Jo. Në website shiten vetëm produkte pa recetë."],
    ["Si mund ta anuloj porosinë?", "Na telefononi ose na shkruani sa më shpejt, me numrin e porosisë."],
    ["Produktet janë origjinale?", "Po, shesim produkte origjinale."],
    ["Harrova fjalëkalimin. Çfarë bëj?", "Te faqja e hyrjes zgjidhni “Harrova fjalëkalimin” dhe ndiqni linkun që ju dërgojmë me email."],
  ];

  return (
    <div className="container-page">
      <Breadcrumbs items={[{ name: "Pyetje të shpeshta" }]} />
      <div className="max-w-3xl">
        <h1 className="mb-6 text-2xl font-bold sm:text-3xl">Pyetje të shpeshta</h1>
        <div className="divide-y divide-line rounded-2xl border border-line">
          {questions.map(([question, answer]) => (
            <details key={question} className="[&[open]>summary>svg]:rotate-180">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 font-medium [&::-webkit-details-marker]:hidden">
                {question}
                <ChevronDown className="size-4 shrink-0 transition-transform" aria-hidden />
              </summary>
              <p className="px-4 pb-4 text-sm leading-7 text-muted">{answer}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-sm">
          Nuk e gjetët përgjigjen?{" "}
          <Link href="/kontakt" className="font-semibold text-primary-strong underline">Na kontaktoni</Link>.
        </p>
      </div>
    </div>
  );
}
