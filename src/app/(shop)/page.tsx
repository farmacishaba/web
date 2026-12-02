import {
  Baby, Banknote, ChevronRight, Droplets, HeartPulse, MessageCircle,
  Pill, ShieldCheck, Sparkles, Store, Sun, Truck, Waves, Shield,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PharmacyCard } from "@/components/pharmacy/pharmacy-card";
import { ProductCard } from "@/components/product/product-card";
import { Carousel, carouselItem } from "@/components/product/product-carousel";
import { BusinessSchema } from "@/components/seo/business-schema";
import { business } from "@/config/business";
import { getBrands, getCategories, getLatestPosts, searchProducts } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { categoryHref } from "@/lib/menu";
import { getSettings } from "@/lib/settings";

// Çdo seksion është ose statik pa afat, ose mbushet vetë nga databaza.
// Kur nuk ka të dhëna, seksioni nuk shfaqet.

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const [settings, categories, newest, brands, posts] = await Promise.all([
    getSettings(),
    getCategories(),
    searchProducts({ sort: "newest", limit: 12 }),
    getBrands(),
    getLatestPosts(3),
  ]);

  return (
    <div className="space-y-14 pt-4 lg:pt-6">
      <BusinessSchema />
      <Hero />
      <Benefits shippingFee={settings.shippingFee} />
      <MainCategories categories={categories.filter((c) => c.level === 1)} />

      {newest.items.length > 0 && (
        <section className="container-page">
          <SectionHeader title="Produkte të reja" href="/produkte" />
          <Carousel label="Produkte të reja">
            {newest.items.map((product) => (
              <li key={product.id} className={carouselItem}>
                <ProductCard product={product} />
              </li>
            ))}
          </Carousel>
        </section>
      )}

      <Needs paths={new Set(categories.map((c) => c.path))} />
      <FeaturedBrands brands={brands.filter((b) => b.isFeatured)} />

      <section className="container-page">
        <SectionHeader title="Farmacitë tona" />
        <div className="grid gap-4 md:grid-cols-2">
          {settings.locations.map((location) => (
            <PharmacyCard key={location.id} location={location} />
          ))}
        </div>
      </section>

      {posts.length > 0 && (
        <section className="container-page">
          <SectionHeader title="Këshilla & Informacion" />
          <ul className="grid gap-4 md:grid-cols-3">
            {posts.map((post) => (
              <li key={post.id}>
                <Link href={`/keshilla/${post.slug}`} className="group block h-full overflow-hidden rounded-2xl border border-line">
                  {post.imageUrl && (
                    <span className="relative block aspect-[16/9]">
                      <Image src={post.imageUrl} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
                    </span>
                  )}
                  <span className="block p-4">
                    <span className="block font-semibold group-hover:text-primary-strong">{post.title}</span>
                    {post.excerpt && (
                      <span className="mt-1 line-clamp-3 block text-sm text-muted">{post.excerpt}</span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function SectionHeader({ title, href }: { title: string; href?: string }) {
  return (
    <div className="mb-5 flex items-center justify-between gap-4">
      <h2 className="section-title">{title}</h2>
      {href && (
        <Link href={href} className="shrink-0 text-sm font-medium text-primary-strong hover:underline">
          Shiko të gjitha
        </Link>
      )}
    </div>
  );
}

function Hero() {
  return (
    <section className="container-page">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-light via-white to-secondary-light">
        <div className="grid items-center gap-6 px-6 py-10 sm:px-10 lg:grid-cols-[3fr_2fr] lg:py-16">
          <div>
            <h1 className="text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
              Farmacia jote në Durrës dhe Golem
            </h1>
            <p className="mt-4 max-w-lg text-muted sm:text-lg">
              Porosit online, paguaj në dorëzim ose tërhiqe në farmaci
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/produkte" className="btn btn-primary px-7 py-3">Shiko produktet</Link>
              <Link href="/farmacite-tona" className="btn btn-outline bg-white px-7 py-3">Farmacitë tona</Link>
            </div>
          </div>
          {/* Vendi i fotos kryesore. Derisa të ketë foto, shfaqet ikona e logos. */}
          <div className="relative hidden place-items-center lg:grid">
            <span className="absolute size-72 rounded-full bg-white/70" aria-hidden />
            <Image src="/logo-icon.svg" alt={business.name} width={240} height={177} unoptimized loading="eager" className="relative" />
          </div>
        </div>
      </div>
    </section>
  );
}

function Benefits({ shippingFee }: { shippingFee: number }) {
  const items: [LucideIcon, string][] = [
    [Banknote, "Pagesa në dorëzim"],
    [Truck, `Dërgesa ${formatPrice(shippingFee)}`],
    [Store, "Tërheqje falas në farmaci"],
    [ShieldCheck, "Produkte origjinale"],
    [MessageCircle, "Këshillë nga farmacisti"],
  ];
  return (
    <section aria-label="Përparësitë" className="container-page">
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {items.map(([Icon, label]) => (
          <li key={label} className="flex items-center gap-3 rounded-2xl border border-line p-3 last:col-span-2 md:flex-col md:p-4 md:text-center md:last:col-span-1">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-light text-primary-strong">
              <Icon className="size-5" aria-hidden />
            </span>
            <span className="text-xs font-medium sm:text-sm">{label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

const categoryStyles: Record<string, [LucideIcon, string]> = {
  dermokozmetike: [Sparkles, "from-rose-100 to-orange-50"],
  "nena-dhe-femija": [Baby, "from-violet-100 to-fuchsia-50"],
  "suplemente-vitamina": [Pill, "from-lime-100 to-yellow-50"],
  farmaci: [HeartPulse, "from-teal-100 to-cyan-50"],
};

/** Fotot e ruajtura te public/kategori (Unsplash). Foto e ngarkuar nga admini ka përparësi. */
const categoryPhotos: Record<string, { src: string; position: string }> = {
  dermokozmetike: { src: "/kategori/dermokozmetike-hd.jpg", position: "40% 50%" },
  "nena-dhe-femija": { src: "/kategori/nena-dhe-femija-hd.jpg", position: "70% 50%" },
  "suplemente-vitamina": { src: "/kategori/suplemente-vitamina-hd.jpg", position: "50% 50%" },
  farmaci: { src: "/kategori/farmaci-hd.jpg", position: "45% 50%" },
};

function MainCategories({
  categories,
}: {
  categories: { id: string; name: string; path: string; imageUrl: string | null }[];
}) {
  if (!categories.length) return null;
  return (
    <section className="container-page">
      <SectionHeader title="Kategoritë kryesore" />
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {categories.map((category) => {
          const [Icon, gradient] = categoryStyles[category.path] ?? [Pill, "from-slate-100 to-white"];
          const photo = category.imageUrl
            ? { src: category.imageUrl, position: "50% 50%" }
            : categoryPhotos[category.path];
          return (
            <li key={category.id}>
              <Link
                href={categoryHref(category.path)}
                className={`group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-2xl bg-gradient-to-br ${gradient} sm:aspect-[4/3] lg:aspect-[4/5]`}
              >
                {photo ? (
                  <Image
                    src={photo.src}
                    alt=""
                    fill
                    quality={85}
                    sizes="(min-width: 1024px) 25vw, 50vw"
                    style={{ objectPosition: photo.position }}
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <Icon className="absolute left-1/2 top-[42%] size-20 -translate-x-1/2 -translate-y-1/2 text-primary-strong/70 transition-transform group-hover:scale-110 sm:size-24" strokeWidth={1.2} aria-hidden />
                )}
                <span className="relative m-3 flex items-center justify-between gap-2 rounded-xl bg-white/95 px-3 py-2.5 text-sm font-semibold sm:px-4">
                  {category.name}
                  <ChevronRight className="size-4 shrink-0 text-primary-strong" aria-hidden />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const needs: [string, string, LucideIcon, string][] = [
  ["Kundër rrudhave", "dermokozmetike/fytyra/kunder-rrudhave", Sparkles, "bg-emerald-100"],
  ["Rënia e flokëve", "dermokozmetike/floket/renia-e-flokeve", Waves, "bg-orange-100"],
  ["Akne & lëkurë e yndyrshme", "dermokozmetike/sipas-llojit-te-lekures/lekurat-e-yndyrshme-aknet", Droplets, "bg-violet-100"],
  ["Mbrojtja nga dielli", "dermokozmetike/fytyra/kujdesi-ndaj-diellit", Sun, "bg-amber-100"],
  ["Imuniteti", "suplemente-vitamina/vitamina-sipas-perdorimit/mbeshtetja-e-imunitetit", Shield, "bg-teal-100"],
  ["Kujdesi për bebin", "nena-dhe-femija/kujdesi-ndaj-femijes", Baby, "bg-pink-100"],
];

function Needs({ paths }: { paths: Set<string> }) {
  // Nëse admini fshin një kategori, karta e saj hiqet vetë.
  const items = needs.filter(([, path]) => paths.has(path));
  if (!items.length) return null;
  return (
    <section className="container-page">
      <SectionHeader title="Kërko sipas nevojës" />
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        {items.map(([label, path, Icon, color]) => (
          <li key={path}>
            <Link href={categoryHref(path)} className={`flex h-full items-center gap-3 rounded-2xl p-4 text-sm font-semibold transition-transform hover:-translate-y-0.5 lg:flex-col lg:justify-center lg:py-6 lg:text-center ${color}`}>
              <Icon className="size-6 shrink-0" aria-hidden />
              <span className="flex-1 lg:flex-none">{label}</span>
              <ChevronRight className="size-4 shrink-0" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function FeaturedBrands({
  brands,
}: {
  brands: { id: string; name: string; slug: string; logoUrl: string | null }[];
}) {
  if (!brands.length) return null;
  return (
    <section className="container-page">
      <SectionHeader title="Markat" href="/markat" />
      <ul className="scrollbar-none flex gap-3 overflow-x-auto pb-1">
        {brands.map((brand) => (
          <li key={brand.id} className="shrink-0">
            <Link href={`/markat/${brand.slug}`} className="grid h-20 w-36 place-items-center rounded-2xl border border-line px-3 text-center text-sm font-semibold text-muted hover:border-primary-strong hover:text-primary-strong">
              {brand.logoUrl ? (
                <span className="relative block h-12 w-28">
                  <Image src={brand.logoUrl} alt={brand.name} fill sizes="112px" className="object-contain" />
                </span>
              ) : (
                brand.name
              )}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
