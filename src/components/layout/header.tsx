import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { getCategoryTree } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { getMenu } from "@/lib/menu";
import { getSettings } from "@/lib/settings";
import { AccountLink } from "./account-link";
import { CartLink } from "./cart-link";
import { Logo } from "./logo";
import { MegaMenu } from "./mega-menu";
import { MobileMenu, MobileSearch } from "./mobile-nav";
import { SearchBox } from "./search-box";

export async function Header() {
  const [settings, menu, tree] = await Promise.all([
    getSettings(),
    getMenu(),
    getCategoryTree(),
  ]);
  const categories = tree.map(({ name, path }) => ({ name, path }));
  const phone = settings.phone ?? settings.locations.find((l) => l.phone)?.phone;

  return (
    <>
      <div className="hidden bg-primary text-xs text-on-primary lg:block">
        <div className="container-page flex items-center justify-between gap-4 py-2">
          <ul className="flex items-center gap-5">
            <li>
              <a href={`mailto:${settings.email}`} className="flex items-center gap-1.5 hover:underline">
                <Mail className="size-3.5" aria-hidden />
                {settings.email}
              </a>
            </li>
            {phone && (
              <li>
                <a href={`tel:${phone.replace(/\s/g, "")}`} className="flex items-center gap-1.5 hover:underline">
                  <Phone className="size-3.5" aria-hidden />
                  {phone}
                </a>
              </li>
            )}
            <li>
              <Link href="/farmacite-tona" className="flex items-center gap-1.5 hover:underline">
                <MapPin className="size-3.5" aria-hidden />
                2 farmaci: Durrës &amp; Golem
              </Link>
            </li>
          </ul>
          <p>Dërgesa {formatPrice(settings.shippingFee)} · Tërheqje falas në farmaci</p>
        </div>
      </div>

      <header className="sticky top-0 z-30 border-b border-line bg-white lg:static lg:border-b-0">
        {/* Mobile */}
        <div className="relative grid grid-cols-[1fr_auto_1fr] items-center px-4 py-2 lg:hidden">
          <div>
            <MobileMenu entries={menu} />
          </div>
          <Logo />
          <div className="-mr-2 flex items-center justify-end">
            <CartLink />
            <Suspense>
              <MobileSearch />
            </Suspense>
          </div>
        </div>

        {/* Desktop */}
        <div className="container-page hidden items-center gap-8 py-4 lg:flex">
          <Logo />
          <div className="mx-auto max-w-2xl flex-1">
            <SearchBox categories={categories} />
          </div>
          <AccountLink />
          <CartLink showTotal />
        </div>
      </header>

      <div className="relative z-20 hidden border-b border-line lg:block">
        <MegaMenu entries={menu} />
      </div>
    </>
  );
}
