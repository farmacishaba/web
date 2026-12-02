import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutForm, type CheckoutDefaults } from "@/components/checkout/checkout-form";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { getSession } from "@/lib/auth";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Porosia", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <div className="container-page">
      <Breadcrumbs items={[{ name: "Shporta", href: "/shporta" }, { name: "Porosia" }]} />
      <h1 className="mb-6 text-2xl font-bold sm:text-3xl">Përfundo porosinë</h1>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-surface" />}>
        <Checkout />
      </Suspense>
    </div>
  );
}

/** Për klientin e loguar fushat vijnë të paraplotësuara. */
async function Checkout() {
  const [session, settings] = await Promise.all([getSession(), getSettings()]);
  let defaults: CheckoutDefaults = {};
  let addresses: (CheckoutDefaults & { id: string; label: string })[] = [];

  if (session) {
    const { profile, user, supabase } = session;
    defaults = {
      firstName: profile?.first_name ?? "",
      lastName: profile?.last_name ?? "",
      phone: profile?.phone ?? "",
      email: user.email ?? "",
    };
    const { data } = await supabase
      .from("addresses")
      .select("*")
      .eq("user_id", user.id)
      .order("is_default", { ascending: false })
      .order("created_at");
    addresses = (data ?? []).map((a) => ({
      id: a.id,
      label: a.label || `${a.street}, ${a.city}`,
      firstName: a.first_name,
      lastName: a.last_name,
      phone: a.phone,
      city: a.city,
      street: a.street,
      note: a.note ?? "",
    }));
  }

  return (
    <CheckoutForm
      shippingFee={settings.shippingFee}
      locations={settings.locations}
      defaults={defaults}
      addresses={addresses}
      loggedIn={!!session}
    />
  );
}
