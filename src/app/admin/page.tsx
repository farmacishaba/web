import {
  CircleAlert, Clock, EyeOff, FileUp, ImageOff, Package, PackageX, Plus, Settings,
  ShoppingBag, TrendingUp, Wallet, type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { OrderList, PageHeader } from "@/components/admin/ui";
import { ProductPlaceholder } from "@/components/product/product-image";
import { requireAdmin } from "@/lib/auth";
import { formatPrice } from "@/lib/format";
import type { OrderRow } from "@/lib/orders";

export default async function Dashboard() {
  const { supabase } = await requireAdmin();
  const count = (filter: string) =>
    supabase.rpc("admin_products", { p_filter: filter, p_limit: 0 });
  const [stats, pending, out, hidden, noPhoto, recent] = await Promise.all([
    supabase.rpc("admin_stats"),
    supabase
      .from("orders")
      .select("*")
      .in("status", ["new", "confirmed", "shipping", "ready_for_pickup"])
      .order("created_at", { ascending: false })
      .limit(8),
    count("out"),
    count("hidden"),
    count("nophoto"),
    supabase.rpc("admin_products", { p_limit: 5 }),
  ]);

  if (stats.error) {
    return (
      <p role="alert" className="rounded-2xl bg-red-50 p-5 text-sm text-red-800">
        Statistikat nuk u lexuan: {stats.error.message}.
      </p>
    );
  }
  const s = stats.data;
  const today = new Intl.DateTimeFormat("sq-AL", {
    timeZone: "Europe/Tirane", weekday: "long", day: "numeric", month: "long",
  }).format(new Date());

  const orderCards: [LucideIcon, string, string, string, boolean?][] = [
    [ShoppingBag, "Porosi të reja sot", String(s.newToday), "/admin/porosite"],
    [Clock, "Presin konfirmim", String(s.unconfirmed), "/admin/porosite?statusi=new", s.unconfirmed > 0],
    [Wallet, "Shitjet sot", formatPrice(s.totalToday), "/admin/porosite"],
    [TrendingUp, "Shitjet këtë muaj", formatPrice(s.totalMonth), "/admin/porosite"],
  ];
  const productCards: [LucideIcon, string, number, string][] = [
    [Package, "Produkte gjithsej", s.products, "/admin/produktet"],
    [PackageX, "Jashtë gjendjes", out.data?.total ?? 0, "/admin/produktet?filtri=out"],
    [EyeOff, "Të fshehura", hidden.data?.total ?? 0, "/admin/produktet?filtri=hidden"],
    [ImageOff, "Pa foto", noPhoto.data?.total ?? 0, "/admin/produktet?filtri=nophoto"],
  ];
  const actions: [LucideIcon, string, string][] = [
    [Plus, "Shto produkt", "/admin/produktet/i-ri"],
    [FileUp, "Importo me CSV", "/admin/produktet/import"],
    [ShoppingBag, "Të gjitha porositë", "/admin/porosite"],
    [Settings, "Oraret dhe telefonat", "/admin/cilesimet"],
  ];
  const latest: { id: string; name: string; price: number; image: string | null; brandName: string | null }[] =
    recent.data?.items ?? [];

  return (
    <>
      <PageHeader title="Mirë se erdhët">
        <span className="inline-block text-sm text-muted first-letter:uppercase">{today}</span>
      </PageHeader>

      {s.unconfirmed > 0 && (
        <Link
          href="/admin/porosite?statusi=new"
          className="mb-5 flex items-center gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm font-medium text-amber-900 hover:bg-amber-100"
        >
          <CircleAlert className="size-5 shrink-0" aria-hidden />
          {s.unconfirmed === 1 ? "1 porosi e re pret" : `${s.unconfirmed} porosi të reja presin`} të telefonohet dhe të konfirmohet.
        </Link>
      )}

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {actions.map(([Icon, label, href]) => (
          <li key={href}>
            <Link href={href} className="flex h-full items-center gap-3 rounded-2xl bg-primary p-4 text-sm font-semibold text-on-primary hover:bg-primary-dark">
              <Icon className="size-5 shrink-0" aria-hidden />
              {label}
            </Link>
          </li>
        ))}
      </ul>

      <Section title="Porositë">
        <ul className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {orderCards.map(([Icon, label, value, href, alert]) => (
            <Stat key={label} icon={Icon} label={label} value={value} href={href} alert={alert} />
          ))}
        </ul>
      </Section>

      <div className="mt-8 grid gap-8 xl:grid-cols-[3fr_2fr]">
        <section>
          <SectionTitle title="Porositë në pritje" href="/admin/porosite?statusi=pritje" />
          <OrderList orders={(pending.data ?? []) as OrderRow[]} />
        </section>

        <section>
          <SectionTitle title="Produktet" href="/admin/produktet" />
          <ul className="grid grid-cols-2 gap-3">
            {productCards.map(([Icon, label, value, href]) => (
              <Stat key={label} icon={Icon} label={label} value={String(value)} href={href} alert={label !== "Produkte gjithsej" && value > 0} />
            ))}
          </ul>
          {latest.length > 0 && (
            <>
              <h3 className="mb-2 mt-5 text-sm font-semibold text-muted">Ndryshuar së fundi</h3>
              <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
                {latest.map((p) => (
                  <li key={p.id}>
                    <Link href={`/admin/produktet/${p.id}`} className="flex items-center gap-3 p-3 text-sm hover:bg-surface">
                      <span className="relative size-10 shrink-0 overflow-hidden rounded-lg">
                        {p.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={p.image} alt="" loading="lazy" className="size-full object-contain" />
                        ) : (
                          <ProductPlaceholder />
                        )}
                      </span>
                      <span className="min-w-0 flex-1 truncate">{p.name}</span>
                      <span className="shrink-0 text-muted">{formatPrice(p.price)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function SectionTitle({ title, href }: { title: string; href: string }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="font-semibold">{title}</h2>
      <Link href={href} className="text-sm font-medium text-primary-strong hover:underline">Shiko të gjitha</Link>
    </div>
  );
}

function Stat({
  icon: Icon, label, value, href, alert,
}: { icon: LucideIcon; label: string; value: string; href: string; alert?: boolean }) {
  return (
    <li>
      <Link href={href} className="flex h-full items-start gap-3 rounded-2xl border border-line bg-white p-4 hover:border-primary-strong">
        <span className={`grid size-10 shrink-0 place-items-center rounded-full ${alert ? "bg-amber-100 text-amber-800" : "bg-primary-light text-primary-strong"}`}>
          <Icon className="size-5" aria-hidden />
        </span>
        <span className="min-w-0">
          <span className="block text-xs text-muted">{label}</span>
          <span className="mt-0.5 block text-xl font-bold">{value}</span>
        </span>
      </Link>
    </li>
  );
}
