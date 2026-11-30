import Image from "next/image";
import { business, fullAddress, locationList } from "@/config/business";

// Faqe e përkohshme deri te faza 2 (ballina e plotë).
export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-10 px-4 py-16 text-center">
      <Image
        src="/logo.png"
        alt={business.name}
        width={420}
        height={87}
        loading="eager"
        className="h-auto w-full max-w-[420px]"
      />
      <div className="max-w-xl">
        <h1 className="text-2xl font-semibold sm:text-3xl">
          Farmacia juaj në Durrës dhe Golem
        </h1>
        <p className="mt-3 text-muted">
          Dyqani online po përgatitet. Së shpejti do të mund të porosisni online
          dhe të paguani në dorëzim, ose ta tërhiqni porosinë në farmaci.
        </p>
      </div>
      <ul className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
        {locationList.map((location) => (
          <li key={location.id} className="rounded-2xl border border-line bg-surface p-6">
            <h2 className="font-semibold">{location.name}</h2>
            <p className="mt-1 text-sm text-muted">{fullAddress(location)}</p>
            <a
              href={location.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-block rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-dark"
            >
              Merr drejtimin
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
