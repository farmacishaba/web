import { Clock, MapPin, Navigation, Phone } from "lucide-react";
import { fullAddress, type PharmacyLocation } from "@/config/business";
import { describeHours } from "@/lib/hours";
import { OpenStatus } from "./open-status";

export function PharmacyCard({
  location,
  map,
}: {
  location: PharmacyLocation;
  map?: boolean;
}) {
  const hours = describeHours(location);
  const { lat, lng } = location.geo;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white">
      {map && (
        <iframe
          title={`Harta: ${location.name}`}
          src={`https://maps.google.com/maps?q=${lat},${lng}&z=16&hl=sq&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-72 w-full border-0"
        />
      )}
      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-semibold">{location.name}</h3>
          <OpenStatus location={location} />
        </div>
        <p className="flex gap-2 text-sm text-muted">
          <MapPin className="mt-0.5 size-4 shrink-0 text-primary-strong" aria-hidden />
          {fullAddress(location)}
        </p>
        {hours.length > 0 && (
          <div className="flex gap-2 text-sm text-muted">
            <Clock className="mt-0.5 size-4 shrink-0 text-primary-strong" aria-hidden />
            <div>
              {hours.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </div>
        )}
        <div className="mt-auto flex flex-wrap gap-3 pt-2">
          <a href={location.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
            <Navigation className="size-4" aria-hidden />
            Merr drejtimin
          </a>
          {location.phone && (
            <a href={`tel:${location.phone.replace(/\s/g, "")}`} className="btn btn-outline">
              <Phone className="size-4" aria-hidden />
              Telefono
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
