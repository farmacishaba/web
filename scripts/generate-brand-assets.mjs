// Gjeneron favicon-at nga public/logo-icon.svg.  Përdorimi: node scripts/generate-brand-assets.mjs
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const icon = await readFile("public/logo-icon.svg", "utf8");
// Versioni katror i ikonës për favicon.
const square = icon.replace('viewBox="35 40 1333 983"', 'viewBox="23 -147 1357 1357"');
await writeFile("src/app/icon.svg", square);

const png = (size) => sharp(Buffer.from(square), { density: 300 }).resize(size, size).png().toBuffer();

// apple-icon: sfond i bardhë me pak hapësirë rreth ikonës
await sharp({ create: { width: 180, height: 180, channels: 4, background: "#ffffff" } })
  .composite([{ input: await png(148) }])
  .png()
  .toFile("src/app/apple-icon.png");

// favicon.ico me imazhe PNG 16, 32 dhe 48 px
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map(png));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
images.forEach((img, i) => {
  const at = 6 + 16 * i;
  header.writeUInt8(sizes[i], at);
  header.writeUInt8(sizes[i], at + 1);
  header.writeUInt16LE(1, at + 4);
  header.writeUInt16LE(32, at + 6);
  header.writeUInt32LE(img.length, at + 8);
  header.writeUInt32LE(offset, at + 12);
  offset += img.length;
});
await writeFile("src/app/favicon.ico", Buffer.concat([header, ...images]));
// Fotoja për ndarje në Facebook dhe WhatsApp (1200×630)
const logo = await sharp("public/logo.png").resize({ width: 960 }).toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 4, background: "#ffffff" } })
  .composite([{ input: logo, gravity: "centre" }])
  .png()
  .toFile("public/og.png");
console.log("Favicon-at dhe og.png u gjeneruan.");
