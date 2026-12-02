import type { Metadata } from "next";
import { CartPage } from "@/components/cart/cart-page";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Shporta", robots: { index: false } };

export default async function Page() {
  const { shippingFee } = await getSettings();
  return (
    <div className="container-page">
      <Breadcrumbs items={[{ name: "Shporta" }]} />
      <h1 className="mb-6 text-2xl font-bold sm:text-3xl">Shporta</h1>
      <CartPage shippingFee={shippingFee} />
    </div>
  );
}
