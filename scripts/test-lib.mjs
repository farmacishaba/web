// Testet e funksioneve të vogla: telefoni, çmimet, CSV dhe siguria e linkeve.
import assert from "node:assert/strict";
import { csvProducts, parsePrice, parseYesNo } from "../src/lib/csv.ts";
import { discountPercent, formatPrice, slugify } from "../src/lib/format.ts";
import { isEmail, normalizePhone, safePath } from "../src/lib/validation.ts";

for (const [input, expected] of [
  ["069 123 4567", "+355691234567"],
  ["+355 69 123 4567", "+355691234567"],
  ["00355-68-1234567", "+355681234567"],
  ["+355 069 123 4567", "+355691234567"],
  ["052 222 333", "+35552222333"],
  ["691234567", null],
  ["069 123 45", null],
  ["+39 333 1234567", null],
  ["abc", null],
]) {
  assert.equal(normalizePhone(input), expected, input);
}

assert.equal(formatPrice(3600).replace(/ /g, " "), "3 600 L");
assert.equal(formatPrice(1234567).replace(/ /g, " "), "1 234 567 L");
assert.equal(discountPercent(800, 1000), 20);
assert.equal(discountPercent(1000, null), null);
assert.equal(slugify("Nëna dhe Fëmija – Çajra 50+"), "nena-dhe-femija-cajra-50");

for (const [input, expected] of [
  ["3600", 3600], ["3 600 L", 3600], ["3.600", 3600], ["1200 lekë", 1200],
  ["12,50", null], ["-5", null], ["", null],
]) {
  assert.equal(parsePrice(input), expected, input);
}
assert.equal(parseYesNo("Jo"), false);
assert.equal(parseYesNo("po"), true);
assert.equal(parseYesNo("", false), false);

const semicolon = csvProducts('﻿Emri;Çmimi;Përshkrimi\r\n"Krem ""X""; 50 ml";1 200;"rresht 1\nrresht 2"\r\n;;\r\n');
assert.deepEqual(semicolon.rows, [
  { emri: 'Krem "X"; 50 ml', cmimi: "1 200", pershkrimi: "rresht 1\nrresht 2" },
]);
assert.equal(csvProducts("emri,cmimi\nA,5").rows[0].cmimi, "5");
assert.ok(csvProducts("a,b\n1,2").error);

assert.equal(safePath("/llogaria/adresat"), "/llogaria/adresat");
for (const bad of ["https://keq.al", "//keq.al", "/\\keq.al", "/\t/keq.al", "javascript:1", ""]) {
  assert.equal(safePath(bad, "/x"), "/x", JSON.stringify(bad));
}
assert.ok(isEmail("a@b.al"));
assert.ok(!isEmail("a@b") && !isEmail("a b@c.al") && !isEmail("<a>@c.al"));

console.log("Testet e funksioneve kaluan.");
