import Link from "next/link";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { requireUser } from "@/lib/auth";
import { deleteAddress } from "../actions";

export default async function AddressesPage() {
  const { supabase, user } = await requireUser();
  const { data } = await supabase
    .from("addresses")
    .select("*")
    .eq("user_id", user.id)
    .order("is_default", { ascending: false })
    .order("created_at");

  return (
    <div>
      <Link href="/llogaria/adresat/re" className="btn btn-primary mb-4">Shto adresë</Link>
      {!data?.length && <p className="text-sm text-muted">Nuk keni adresa të ruajtura.</p>}
      <ul className="grid gap-3 md:grid-cols-2">
        {data?.map((a) => (
          <li key={a.id} className="rounded-2xl border border-line p-4 text-sm">
            <p className="font-semibold">
              {a.label || a.city}
              {a.is_default && (
                <span className="ml-2 rounded-full bg-primary-light px-2 py-0.5 text-xs text-primary-strong">Kryesore</span>
              )}
            </p>
            <p>{a.first_name} {a.last_name} · {a.phone}</p>
            <p className="text-muted">{a.street}, {a.city}</p>
            <div className="mt-3 flex gap-4">
              <Link href={`/llogaria/adresat/${a.id}`} className="font-medium text-primary-strong hover:underline">Ndrysho</Link>
              <form action={deleteAddress}>
                <input type="hidden" name="id" value={a.id} />
                <ConfirmButton message="Ta fshij këtë adresë?" className="font-medium text-red-700 hover:underline">
                  Fshi
                </ConfirmButton>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
