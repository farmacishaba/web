# Farmaci Shaba (farmacishaba.com)

Dyqan online për farmacinë me dy pika, Durrës dhe Golem. Next.js (App Router), TypeScript, Tailwind CSS, Supabase, Resend, Vercel. Kërkesat fillestare: [master-prompt-farmaci-shaba.md](master-prompt-farmaci-shaba.md).

Të gjashtë fazat janë ndërtuar. Ndryshim nga kërkesat: **nuk ka produkte demo**; produktet shtohen nga paneli admin.

## Nisja lokale

Kërkohet Node.js 22.18 ose më i ri.

```powershell
npm install
```

```powershell
Copy-Item .env.example .env.local
```

```powershell
npm run dev
```

Site-i hapet te http://localhost:3000.

## Supabase

1. Krijo projektin te [supabase.com](https://supabase.com).
2. **SQL Editor**: ekzekuto me radhë:
   1. [supabase/migrations/0001_schema.sql](supabase/migrations/0001_schema.sql)
   2. [supabase/seed.sql](supabase/seed.sql)
   3. [supabase/migrations/0002_catalog.sql](supabase/migrations/0002_catalog.sql)
   4. [supabase/migrations/0003_orders_admin.sql](supabase/migrations/0003_orders_admin.sql)
3. **Project Settings → API Keys**: vendos URL-në, çelësin publishable dhe çelësin secret te `.env.local`.
4. **Authentication → Users → Add user**: `farmacishaba@gmail.com`, fjalëkalim i fortë, *Auto Confirm User*.
5. Jepi rolin admin (SQL Editor):

```sql
select private.make_admin('farmacishaba@gmail.com');
```

6. **Authentication → Sign In / Providers**: lëre të aktivizuar *Confirm email*.
7. **Authentication → URL Configuration**:
   - Site URL: `https://www.farmacishaba.com`
   - Redirect URLs: `https://www.farmacishaba.com/**` dhe `http://localhost:3000/**`
8. **Authentication → Emails → Templates**: ngjit tekstet shqip nga [supabase/email-templates](supabase/email-templates).
9. **Authentication → Emails → SMTP Settings**: email-et e integruara të Supabase kanë kufi shumë të vogël, ndaj lidh Resend: host `smtp.resend.com`, porta `465`, përdoruesi `resend`, fjalëkalimi është çelësi API i Resend, dërguesi `porosi@farmacishaba.com`.
10. Kontrollo: `npm run db:check`.

### Hyrja me Google (opsionale)

Aktivizo Google te **Authentication → Providers**, pastaj vendos `NEXT_PUBLIC_GOOGLE_LOGIN=1`.

## Resend (email-et)

1. Krijo llogari te [resend.com](https://resend.com).
2. **Domains**: shto `farmacishaba.com` dhe vendos rekordet DNS që të jep.
3. **API Keys**: krijo një çelës dhe vendose te `RESEND_API_KEY`.

Pa `RESEND_API_KEY` porositë punojnë normalisht, por email-et nuk dërgohen dhe formulari i kontaktit i thotë vizitorit të shkruajë direkt.

## Publikimi në Vercel

1. Te [vercel.com](https://vercel.com): **Add New → Project** dhe zgjidh repo-n `farmacishaba/web`.
2. **Para deploy-it të parë** shto variablat e mjedisit (tabela më poshtë). Pa to build-i dështon.
3. **Settings → Domains**: shto `farmacishaba.com` dhe vendos rekordet DNS që të jep Vercel.
4. Derisa domeni të lidhet, vendos `NEXT_PUBLIC_SITE_URL` dhe *Site URL* në Supabase te adresa `https://….vercel.app`. Pas lidhjes ndryshoji te domeni dhe bëj redeploy.

## Variablat e mjedisit

| Variabla | Përshkrimi |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL e projektit Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Çelësi publik |
| `SUPABASE_SECRET_KEY` | Çelësi sekret, vetëm në server |
| `RESEND_API_KEY` | Çelësi i Resend |
| `EMAIL_FROM` | `Farmaci Shaba <porosi@farmacishaba.com>` |
| `NEXT_PUBLIC_SITE_URL` | `https://www.farmacishaba.com` |
| `NEXT_PUBLIC_GOOGLE_LOGIN` | `1` për butonin e Google (opsionale) |

## Paneli admin (`/admin`)

Hyr te `/hyr` me llogarinë admin.

- **Porositë:** filtra sipas statusit, mënyrës, pikës dhe datës; ndryshimi i statusit; telefonata; printimi.
- **Cilësimet:** transporti, email-i i njoftimeve, telefonat, adresat, oraret dhe sezoni i verës.
- **Kategoritë, Markat, Artikujt:** shtim, ndryshim, fshirje. Seksioni i këshillave del në ballinë vetëm kur ka artikull të publikuar.

Ndryshimet shfaqen në website brenda pak sekondash (rifresko faqen).

### Si shtohen produktet

**Një nga një:** *Produktet → Shto produkt*. Mjaftojnë emri dhe çmimi. Zgjidh kategoritë, që produkti të shfaqet te faqet e tyre. Fotot vendosen me link Cloudinary (*Copy URL*) dhe mund të shtohen më vonë.

**Me CSV:** *Produktet → Import CSV → Shkarko shembullin*. Plotësoje në Excel dhe ruaje si **CSV UTF-8**.

| Kolona | Shënim |
|---|---|
| `emri`, `cmimi` | të detyrueshme |
| `marka` | krijohet vetë nëse s'ekziston |
| `kategorite` | p.sh. `dermokozmetike/fytyra/serume`, disa të ndara me `\|` |
| `cmimi_vjeter` | më i madh se çmimi; shfaq zbritjen |
| `ne_gjendje`, `aktiv` | `po` ose `jo` |
| `foto` | linke Cloudinary, të ndara me `\|` |
| `sku`, `barkodi`, `pershkrimi_shkurter`, `pershkrimi`, `perdorimi`, `perberesit`, `paralajmerime` | opsionale |

Produkti me të njëjtin SKU (ose emër, kur s'ka SKU) përditësohet. Qelizat bosh nuk fshijnë të dhënat ekzistuese.

## Komandat

| Komanda | Çfarë bën |
|---|---|
| `npm run dev` | Serveri lokal |
| `npm run build` | Build për prodhim |
| `npm run lint` / `npm run typecheck` | Kontrolli i kodit |
| `npm test` | Databaza dhe RLS, oraret, funksionet |
| `npm run db:check` | Kontrollon lidhjen me Supabase |
| `npm run email:test` | Dërgon një email prove me Resend |
| `npm run db:seed-sql` | Rigjeneron `supabase/seed.sql` |
| `npm run brand:assets` | Rigjeneron favicon-at dhe `og.png` |
| `npm run mock:db` / `npm run mock:dev` | Provë lokale pa prekur Supabase-in |

### Prova lokale me produkte (pa prekur Supabase-in)

Në një terminal:

```powershell
npm run mock:db
```

Në një terminal tjetër:

```powershell
npm run mock:dev
```

Llogaritë e provës dhe fjalëkalimi janë në krye të [scripts/mock-supabase.mjs](scripts/mock-supabase.mjs). Pas provës fshij dosjen `.next`.

## Struktura

```
src/config/business.ts   Të dhënat fillestare të biznesit
src/app/globals.css      Ngjyrat e brandit
src/app/(shop)/          Faqet publike dhe llogaria
src/app/admin/           Paneli admin dhe veprimet e tij
src/components/          Komponentët
src/lib/                 Katalogu, porositë, email-et, oraret, SEO
src/proxy.ts             Sesioni dhe mbrojtja e /llogaria dhe /admin
supabase/                Migrimet, seed-i, tekstet e email-eve
scripts/                 Seed, favicon, testet, Supabase i provës
```

## Për t'u rishikuar para hapjes

- Tekstet e faqeve statike (sidomos **Kthimet**: afati 14 ditë dhe përjashtimet; **Privatësia**; **Kushtet**) janë propozime, jo këshillë ligjore.
- Telefonat, orari i dimrit në Golem dhe datat e sezonit të verës (tani 1 qershor – 30 shtator).
- Fotoja e ballinës dhe fotot e 4 kategoritë kryesore (nga admini).
