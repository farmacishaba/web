import { cacheLife } from "next/cache";
import Link from "next/link";
import { business, fullAddress } from "@/config/business";
import { getCategoryTree } from "@/lib/catalog";
import { describeHours } from "@/lib/hours";
import { categoryHref } from "@/lib/menu";
import { getSettings } from "@/lib/settings";
import { Logo } from "./logo";

const customerLinks = [
  ["/llogaria", "Llogaria ime"],
  ["/dergesa-dhe-pagesa", "Dërgesa & pagesa"],
  ["/kthimet", "Kthimet"],
  ["/pyetje-te-shpeshta", "Pyetje të shpeshta"],
  ["/kontakt", "Kontakt"],
  ["/rreth-nesh", "Rreth nesh"],
];

async function Copyright() {
  "use cache";
  cacheLife("days");
  return (
    <p>
      © {new Date().getFullYear()} {business.name}. Të gjitha të drejtat e rezervuara.
      <span className="mx-2" aria-hidden>·</span>
      <span className="whitespace-nowrap">
        Website u krijua nga{" "}
        <a
          href="https://www.webgreal.com"
          target="_blank"
          rel="noopener"
          className="font-medium text-primary-strong hover:underline"
        >
          webgreal.com
        </a>
      </span>
    </p>
  );
}

export async function Footer() {
  const [settings, tree] = await Promise.all([getSettings(), getCategoryTree()]);
  const social = [
    ["Facebook", settings.social.facebook],
    ["Instagram", settings.social.instagram],
  ].filter((entry): entry is [string, string] => !!entry[1]);

  return (
    <footer className="mt-16 border-t border-line bg-surface text-sm">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-4 text-muted">{business.description}</p>
          <p className="mt-3">
            <a href={`mailto:${settings.email}`} className="text-primary-strong hover:underline">
              {settings.email}
            </a>
          </p>
          {social.length > 0 && (
            <ul className="mt-3 flex gap-4">
              {social.map(([name, href]) => (
                <li key={name}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className="font-medium text-primary-strong hover:underline">
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <FooterColumn title="Kategoritë">
          {[...tree.map((c) => [categoryHref(c.path), c.name]), ["/markat", "Markat"]].map(
            ([href, label]) => (
              <li key={href}>
                <Link href={href} className="text-muted hover:text-primary-strong">{label}</Link>
              </li>
            ),
          )}
        </FooterColumn>

        <FooterColumn title="Shërbimi i klientit">
          {customerLinks.map(([href, label]) => (
            <li key={href}>
              <Link href={href} className="text-muted hover:text-primary-strong">{label}</Link>
            </li>
          ))}
        </FooterColumn>

        <FooterColumn title="Farmacitë tona">
          {settings.locations.map((location) => (
            <li key={location.id} className="text-muted">
              <Link href="/farmacite-tona" className="font-medium text-ink hover:text-primary-strong">
                {location.city}
              </Link>
              <p>{fullAddress(location)}</p>
              {describeHours(location).map((line) => (
                <p key={line}>{line}</p>
              ))}
              {location.phone && (
                <a href={`tel:${location.phone.replace(/\s/g, "")}`} className="hover:text-primary-strong">
                  {location.phone}
                </a>
              )}
            </li>
          ))}
        </FooterColumn>
      </div>

      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-muted sm:flex-row sm:justify-between">
          <Copyright />
          <p className="flex gap-4">
            <Link href="/privatesia" className="hover:text-primary-strong">Privatësia</Link>
            <Link href="/kushtet" className="hover:text-primary-strong">Kushtet</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="font-semibold">{title}</h2>
      <ul className="mt-4 space-y-2.5">{children}</ul>
    </div>
  );
}
