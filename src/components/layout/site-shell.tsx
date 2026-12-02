import { Suspense, type ReactNode } from "react";
import { CartDrawer } from "../cart/cart-drawer";
import { CartSync } from "../cart/cart-sync";
import { Footer } from "./footer";
import { Header } from "./header";
import { CookieBanner } from "./cookie-banner";
import { BottomNav } from "./mobile-nav";

/** Korniza e faqeve publike (admini do të ketë të veten). */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col pb-16 lg:pb-0">
      <a
        href="#permbajtja"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow-lg"
      >
        Kalo te përmbajtja
      </a>
      <Header />
      <main id="permbajtja" className="flex-1">
        {children}
      </main>
      <Footer />
      <Suspense>
        <BottomNav />
      </Suspense>
      <CartDrawer />
      <CartSync />
      <CookieBanner />
    </div>
  );
}
