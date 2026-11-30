# Farmaci Shaba (farmacishaba.al)

Dyqan online për farmacinë me dy pika, Durrës dhe Golem. Next.js (App Router), TypeScript, Tailwind CSS, Supabase, Resend, Vercel. Kërkesat e plota: [master-prompt-farmaci-shaba.md](master-prompt-farmaci-shaba.md).

## Gjendja e fazave

| Faza | Përmbajtja | Gjendja |
|---|---|---|
| 1 | Setup, tema, skema, RLS, seed | Gati |
| 2 | Frontend publik | Në pritje |
| 3 | Shporta, checkout, email-e | Në pritje |
| 4 | Llogaria e klientit | Në pritje |
| 5 | Paneli admin | Në pritje |
| 6 | Faqet statike, SEO, kontrolli final | Në pritje |

Ndryshim nga kërkesat: **nuk ka produkte demo**. Produktet shtohen nga paneli admin.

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

1. Krijo një projekt te [supabase.com](https://supabase.com) (rajoni: Frankfurt).
2. **SQL Editor**: ekzekuto [supabase/migrations/0001_schema.sql](supabase/migrations/0001_schema.sql), pastaj [supabase/seed.sql](supabase/seed.sql).
3. **Project Settings → API Keys**: kopjo URL-në, çelësin publishable dhe çelësin secret te `.env.local`.
4. **Authentication → Users → Add user**: email `farmacishaba@gmail.com`, një fjalëkalim i fortë, me opsionin *Auto Confirm User*.
5. Në SQL Editor, jepi rolin admin:

```sql
select private.make_admin('farmacishaba@gmail.com');
```

6. **Authentication → Sign In / Providers**: lëre të aktivizuar *Confirm email*.
7. **Authentication → URL Configuration**: Site URL `https://farmacishaba.al`.

8. Kontrollo lidhjen: `npm run db:check`.

## Variablat e mjedisit

| Variabla | Përshkrimi |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL e projektit Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Çelësi publik |
| `SUPABASE_SECRET_KEY` | Çelësi sekret, vetëm në server |
| `RESEND_API_KEY` | Çelësi i Resend (faza 3) |
| `EMAIL_FROM` | Dërguesi; domeni duhet verifikuar në Resend |
| `NEXT_PUBLIC_SITE_URL` | `https://farmacishaba.al` në prodhim |

## Komandat

| Komanda | Çfarë bën |
|---|---|
| `npm run dev` | Serveri lokal |
| `npm run build` | Build për prodhim |
| `npm run lint` / `npm run typecheck` | Kontrolli i kodit |
| `npm run db:seed-sql` | Rigjeneron `supabase/seed.sql` |
| `npm run db:test` | Teston skemën, seed-in dhe RLS në një Postgres lokal |
| `npm run brand:assets` | Rigjeneron favicon-at nga `public/logo-icon.svg` |

## Struktura

```
src/config/business.ts   Të dhënat e biznesit (adresa, orare, telefona)
src/app/globals.css      Ngjyrat e brandit
src/app/                 Faqet
src/lib/                 Formatimi i çmimeve, klientët Supabase
supabase/                Migrimet dhe seed-i
scripts/                 Seed, favicon, testet e databazës
public/                  logo.png, logo-icon.svg
```

## Si shtohen produktet

Nga `/admin` (faza 5): një nga një, ose me import CSV.
