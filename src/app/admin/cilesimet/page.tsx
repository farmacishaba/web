import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/content-forms";
import { PageHeader } from "@/components/admin/ui";
import { business, locations } from "@/config/business";
import { requireAdmin } from "@/lib/auth";
import type { StoreSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Cilësimet" };

export default async function SettingsPage() {
  const { supabase } = await requireAdmin();
  // Pa cache: forma duhet të tregojë gjithmonë vlerat e fundit.
  const { data, error } = await supabase.from("settings").select("key, value");
  if (error) throw new Error(error.message);
  const saved = Object.fromEntries(data.map((row) => [row.key, row.value]));

  const settings: StoreSettings = {
    email: saved.contact?.email ?? business.email,
    phone: saved.contact?.phone ?? business.phone,
    social: { ...business.social, ...saved.contact?.social },
    shippingFee: saved.shipping_fee ?? business.shippingFee,
    locations: Object.values(locations).map((l) => ({ ...l, ...saved.locations?.[l.id] })),
    hero: "", // ndryshohet te "Faqja kryesore"
    homeCards: null,
  };

  return (
    <>
      <PageHeader title="Cilësimet" />
      <SettingsForm
        settings={settings}
        notificationEmail={saved.order_notification_email ?? business.orderNotificationEmail}
      />
    </>
  );
}
