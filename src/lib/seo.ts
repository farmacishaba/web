import type { Metadata } from "next";
import { business, type PharmacyLocation } from "@/config/business";
import type { StoreSettings } from "./settings";
import type { ProductDetail } from "./types";

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://")
  ? process.env.NEXT_PUBLIC_SITE_URL
  : business.url
).replace(/\/$/, "");

export const absolute = (path: string) => new URL(path, `${siteUrl}/`).toString();

/** Meta të dhënat e një faqeje, me Open Graph për Facebook dhe WhatsApp. */
export function pageMeta({
  title,
  description,
  path,
  image = "/og.png",
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "sq_AL",
      siteName: business.name,
      title,
      description,
      url: path,
      images: [image],
    },
  };
}

export function organizationSchema(settings: StoreSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": absolute("/#organizata"),
    name: business.name,
    url: absolute("/"),
    logo: absolute("/logo.png"),
    email: settings.email,
    ...(settings.phone && { telephone: settings.phone }),
    sameAs: Object.values(settings.social).filter(Boolean),
  };
}

const days = [
  "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday",
];

export function pharmacySchema(
  location: PharmacyLocation,
  settings: StoreSettings,
  year: number,
) {
  const { hours, summer } = location;
  const spec = [
    hours && {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: days,
      opens: hours.open,
      closes: hours.close,
    },
    summer && {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: days,
      opens: summer.hours.open,
      closes: summer.hours.close,
      validFrom: `${year}-${summer.from}`,
      validThrough: `${summer.from <= summer.to ? year : year + 1}-${summer.to}`,
    },
  ].filter(Boolean);

  const phone = location.phone ?? settings.phone;
  return {
    "@context": "https://schema.org",
    "@type": "Pharmacy",
    "@id": absolute(`/farmacite-tona#${location.id}`),
    name: location.name,
    url: absolute("/farmacite-tona"),
    image: absolute("/logo.png"),
    email: settings.email,
    ...(phone && { telephone: phone }),
    address: {
      "@type": "PostalAddress",
      ...(location.street && { streetAddress: location.street }),
      addressLocality: location.city,
      addressCountry: "AL",
    },
    geo: { "@type": "GeoCoordinates", latitude: location.geo.lat, longitude: location.geo.lng },
    hasMap: location.mapsUrl,
    parentOrganization: { "@id": absolute("/#organizata") },
    ...(spec.length && { openingHoursSpecification: spec }),
  };
}

export function productSchema(product: ProductDetail) {
  const url = absolute(`/produkt/${product.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    url,
    description: product.shortDescription ?? product.description ?? product.name,
    image: product.images.length ? product.images : [absolute("/logo.png")],
    ...(product.sku && { sku: product.sku }),
    ...(product.brandName && { brand: { "@type": "Brand", name: product.brandName } }),
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: business.currency,
      price: product.price,
      availability: `https://schema.org/${product.inStock ? "InStock" : "OutOfStock"}`,
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": absolute("/#organizata") },
    },
  };
}
