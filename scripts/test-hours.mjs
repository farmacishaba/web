// Testet e logjikës "Hapur tani / Mbyllur". Përdorimi: npm run test:hours
import assert from "node:assert/strict";
import { locations } from "../src/config/business.ts";
import { openState } from "../src/lib/hours.ts";

// Orët jepen në kohë lokale: vera është UTC+2, dimri UTC+1.
const at = (iso) => new Date(iso);
const { durres, golem } = locations;

const cases = [
  [durres, "2026-11-30T07:59+01:00", "closed"],
  [durres, "2026-11-30T08:00+01:00", "open"],
  [durres, "2026-11-30T20:59+01:00", "open"],
  [durres, "2026-11-30T21:00+01:00", "closed"],
  [golem, "2026-07-15T05:59+02:00", "closed"],
  [golem, "2026-07-15T06:00+02:00", "open"],
  [golem, "2026-07-15T23:59+02:00", "open"],
  [golem, "2026-07-16T00:30+02:00", "open"],
  [golem, "2026-07-16T01:00+02:00", "closed"],
  // Nata e fundit e sezonit vazhdon pas mesnate edhe kur sezoni ka mbaruar.
  [golem, "2026-10-01T00:30+02:00", "open"],
  [golem, "2026-10-01T12:00+02:00", "unknown"],
  // Para ditës së parë të sezonit nuk ka orar veror të djeshëm.
  [golem, "2026-06-01T00:30+02:00", "closed"],
];

for (const [location, time, expected] of cases) {
  assert.equal(openState(location, at(time)).status, expected, `${location.id} ${time}`);
}

// Orar dimri i plotësuar nga admini
const withWinter = { ...golem, hours: { open: "08:00", close: "20:00" } };
assert.equal(openState(withWinter, at("2026-12-10T19:00+01:00")).status, "open");
assert.deepEqual(openState(withWinter, at("2026-12-10T22:00+01:00")), {
  status: "closed",
  opensAt: "08:00",
});

console.log(`${cases.length + 2} teste të orarit kaluan.`);
