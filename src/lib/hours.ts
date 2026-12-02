import type { OpeningHours, PharmacyLocation } from "../config/business";

type Schedule = Pick<PharmacyLocation, "hours" | "summer">;

export type OpenState =
  | { status: "open"; closesAt: string }
  | { status: "closed"; opensAt: string | null }
  | { status: "unknown" };

const TIME_ZONE = "Europe/Tirane";

function minutes(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

/** Data dhe ora në Shqipëri, pavarësisht zonës orare të pajisjes. */
function localParts(now: Date) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  return {
    date: new Date(Date.UTC(+parts.year, +parts.month - 1, +parts.day)),
    time: +parts.hour * 60 + +parts.minute,
  };
}

const monthDay = (date: Date) => date.toISOString().slice(5, 10);

export function inSeason(day: string, from: string, to: string) {
  // Sezoni mund të kalojë ndërrimin e vitit (p.sh. 11-01 → 03-01).
  return from <= to ? day >= from && day <= to : day >= from || day <= to;
}

/** Orari që vlen për një ditë të caktuar ("MM-DD"). */
export function hoursFor(location: Schedule, day: string): OpeningHours | null {
  const { summer, hours } = location;
  return summer && inSeason(day, summer.from, summer.to) ? summer.hours : hours;
}

export function todayHours(location: Schedule, now: Date) {
  return hoursFor(location, monthDay(localParts(now).date));
}

export function openState(location: Schedule, now: Date): OpenState {
  const { date, time } = localParts(now);
  const yesterday = new Date(date.getTime() - 86_400_000);

  // 1) Orari i djeshëm që vazhdon pas mesnate.
  const before = hoursFor(location, monthDay(yesterday));
  if (
    before &&
    minutes(before.close) <= minutes(before.open) &&
    time < minutes(before.close)
  ) {
    return { status: "open", closesAt: before.close };
  }

  // 2) Orari i sotëm.
  const today = hoursFor(location, monthDay(date));
  if (!today) return { status: "unknown" };

  const opens = minutes(today.open);
  const closes = minutes(today.close);
  const overnight = closes <= opens;
  if (time >= opens && (overnight || time < closes)) {
    return { status: "open", closesAt: today.close };
  }
  if (time < opens) return { status: "closed", opensAt: today.open };

  const tomorrow = new Date(date.getTime() + 86_400_000);
  return {
    status: "closed",
    opensAt: hoursFor(location, monthDay(tomorrow))?.open ?? null,
  };
}

const formatDay = (day: string) => {
  const [month, d] = day.split("-").map(Number);
  const names = [
    "janar", "shkurt", "mars", "prill", "maj", "qershor",
    "korrik", "gusht", "shtator", "tetor", "nëntor", "dhjetor",
  ];
  return `${d} ${names[month - 1]}`;
};

/** Rreshtat e orarit për t'u shfaqur, p.sh. "Vera (1 qershor – …): 06:00–01:00". */
export function describeHours({ hours, summer }: Schedule) {
  const range = (h: OpeningHours) => `${h.open}–${h.close}`;
  if (!summer) return hours ? [`Çdo ditë ${range(hours)}`] : [];
  const lines = [
    `Vera (${formatDay(summer.from)} – ${formatDay(summer.to)}): ${range(summer.hours)}`,
  ];
  if (hours) lines.push(`Pjesa tjetër e vitit: ${range(hours)}`);
  return lines;
}
