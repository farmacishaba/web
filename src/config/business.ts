/**
 * Burimi i vetëm i të dhënave të biznesit. Përdoret nga header, footer,
 * kontakti, checkout dhe schema.org, që emri, adresa dhe telefoni të jenë
 * identikë kudo (edhe me Google Business Profile).
 *
 * Vlera `null` = ende e paplotësuar; ndërfaqja nuk e shfaq.
 * Oraret, telefonat, transporti dhe email-i i njoftimeve do të ndryshohen edhe
 * nga /admin/cilesimet (tabela `settings`); këtu janë vlerat fillestare.
 */

export type OpeningHours = {
  /** "HH:MM". Kur `close` është më e vogël se `open`, mbyllet pas mesnate. */
  open: string;
  close: string;
};

export type Season = {
  /** "MM-DD", datat përfshihen dhe përsëriten çdo vit. */
  from: string;
  to: string;
  hours: OpeningHours;
};

export type LocationId = "durres" | "golem";

export type PharmacyLocation = {
  id: LocationId;
  name: string;
  city: string;
  street: string | null;
  phone: string | null;
  geo: { lat: number; lng: number };
  mapsUrl: string;
  /** Orari jashtë sezonit të verës. `null` = nuk dihet ende. */
  hours: OpeningHours | null;
  summer: Season | null;
};

export const business = {
  name: "Farmaci Shaba",
  domain: "farmacishaba.com",
  url: "https://www.farmacishaba.com",
  description:
    "Farmacia juaj në Durrës dhe Golem: dermokozmetikë, produkte për nënën dhe fëmijën, suplemente dhe produkte farmaceutike pa recetë.",
  email: "farmacishaba@gmail.com",
  orderNotificationEmail: "farmacishaba@gmail.com",
  phone: null as string | null,
  social: {
    facebook: null as string | null,
    instagram: null as string | null,
  },
  currency: "ALL",
  shippingFee: 300,
  timeZone: "Europe/Tirane",
} as const;

export const locations: Record<LocationId, PharmacyLocation> = {
  durres: {
    id: "durres",
    name: "Farmaci Shaba – Durrës",
    city: "Durrës",
    street: "Rruga Abaz Çelkupa",
    phone: null,
    geo: { lat: 41.321479, lng: 19.453065 },
    mapsUrl: "https://maps.app.goo.gl/suqGnargjvtuEREJ8",
    hours: { open: "08:00", close: "21:00" },
    summer: null,
  },
  golem: {
    id: "golem",
    name: "Farmaci Shaba – Golem",
    city: "Golem",
    street: "Bulevardi i Pishave",
    phone: null,
    geo: { lat: 41.251902, lng: 19.521137 },
    mapsUrl: "https://maps.app.goo.gl/t3J3nErjazx6x9j98",
    hours: null, // orari i dimrit
    // Datat e sezonit janë të përkohshme, për t'u konfirmuar.
    summer: { from: "06-01", to: "09-30", hours: { open: "06:00", close: "01:00" } },
  },
};

export const locationList = Object.values(locations);

/** Adresa e plotë, p.sh. "Rruga Abaz Çelkupa, Durrës". */
export function fullAddress(location: PharmacyLocation) {
  return [location.street, location.city].filter(Boolean).join(", ");
}
