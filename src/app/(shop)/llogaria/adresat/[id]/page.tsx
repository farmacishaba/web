import { notFound } from "next/navigation";
import { AddressForm, type AddressValues } from "@/components/account/account-forms";
import { requireUser } from "@/lib/auth";

/** `/llogaria/adresat/re` për adresë të re, ose id-ja e adresës. */
export default async function AddressPage({ params }: PageProps<"/llogaria/adresat/[id]">) {
  const { id } = await params;
  const { supabase, user, profile } = await requireUser();

  let defaults: AddressValues = {
    firstName: profile?.first_name ?? "",
    lastName: profile?.last_name ?? "",
    phone: profile?.phone ?? "",
  };
  if (id !== "re") {
    if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
    const { data: a } = await supabase
      .from("addresses")
      .select("*")
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle();
    if (!a) notFound();
    defaults = {
      id: a.id,
      label: a.label ?? "",
      firstName: a.first_name,
      lastName: a.last_name,
      phone: a.phone,
      city: a.city,
      street: a.street,
      note: a.note ?? "",
      isDefault: a.is_default ? "on" : "",
    };
  }

  return (
    <div>
      <h2 className="mb-4 text-xl font-semibold">{id === "re" ? "Adresë e re" : "Ndrysho adresën"}</h2>
      <AddressForm key={id} defaults={defaults} />
    </div>
  );
}
