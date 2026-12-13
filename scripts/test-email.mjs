// Dërgon një email prove me Resend te adresa e farmacisë.
// Përdorimi: npm run email:test
import { business } from "../src/config/business.ts";

const key = process.env.RESEND_API_KEY;
const from = process.env.EMAIL_FROM || `${business.name} <porosi@${business.domain}>`;
if (!key) {
  console.error("✗ Vendosni RESEND_API_KEY te .env.local.");
  process.exit(1);
}

const response = await fetch("https://api.resend.com/emails", {
  method: "POST",
  headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
  body: JSON.stringify({
    from,
    to: business.orderNotificationEmail,
    subject: "Provë: email-et e website-it punojnë",
    html: "<p>Ky është një email prove nga website-i i Farmaci Shaba. Njoftimet për porositë do të vijnë këtu.</p>",
  }),
});
const result = await response.json().catch(() => ({}));

if (response.ok) {
  console.log(`✓ U dërgua nga ${from} te ${business.orderNotificationEmail}. Kontrolloni edhe Spam.`);
} else {
  console.error(`✗ Resend ${response.status}: ${result.message ?? "gabim i panjohur"}`);
  if (response.status === 401) console.error("  Çelësi API nuk është i saktë.");
  if (response.status === 403) console.error(`  Verifikoni domenin ${business.domain} te Resend → Domains.`);
  process.exit(1);
}
