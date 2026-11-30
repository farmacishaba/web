# MASTER PROMPT: Website e-commerce për "Farmaci Shaba"

Ndërto një website e-commerce të plotë për **Farmaci Shaba**, një farmaci me dy pika fizike (Durrës dhe Golem). Website-i do të jetë **vetëm në shqip**. Të gjitha tekstet, butonat, mesazhet e gabimit, email-et dhe meta tag-et duhet të jenë në shqip, pa ndërrues gjuhe.

Lexo të gjithë prompt-in para se të fillosh. Puno me faza (shih seksionin 12) dhe më trego rezultatin pas çdo faze.

---

## 1. Stack teknik

- **Next.js** (App Router) + **TypeScript** + **Tailwind CSS**
- **Supabase**: databaza (Postgres), Auth (llogaritë e klientëve), Storage (fotot e produkteve)
- Deploy në **Vercel**
- Email transaksional (konfirmim porosie te klienti dhe njoftim porosie e re te farmacia) me **Resend**
- Të gjitha çmimet në **Lekë**, formati: `3 600 L`

## 2. Brandi

- Emri: **Farmaci Shaba**
- Logon do ta vendos te `/public/logo.png` (dhe `/public/logo.svg` nëse e kam). Deri atëherë përdor një placeholder me tekst.
- Paleta e ngjyrave merret nga logoja. Vendosi ngjyrat si CSS variables / Tailwind theme (`primary`, `secondary`, `accent`) që të ndryshohen nga një vend i vetëm.
- Stili: i pastër, i bardhë, profesional, i besueshëm, si farmaci moderne. Fonti: **Poppins** ose **Inter**.
- Favicon nga logoja.

## 3. Frymëzimi dhe çfarë NUK duam

Struktura merr frymëzim nga **https://farmaon.al**: top bar, header me kërkim, mega menu me kategori, grid produktesh, footer me kolona, bottom nav në mobile.

**Rregull i rëndësishëm:** klientja nuk do të përditësojë rregullisht banera dhe oferta. Prandaj website-i **nuk duhet** të ketë:
- slider me banera promocionale
- seksione si "Black Friday", "Oferta e javës", zbritje sipas markave
- gift card
- seksion "shkarko aplikacionin"
- asnjë seksion që duket bosh ose i vjetër nëse nuk preket për muaj të tërë

Çdo seksion i ballinës duhet të jetë **statik dhe pa afat**, ose të mbushet **automatikisht** nga databaza (p.sh. produktet më të reja).

## 4. Informacioni i biznesit

Vendosi te një file konfigurimi qendror, p.sh. `src/config/business.ts`, që përdoret kudo: header, footer, kontakt, checkout, schema.

**Farmaci Shaba – Durrës**
- Google Maps: https://maps.app.goo.gl/suqGnargjvtuEREJ8
- Koordinatat: 41.321479, 19.453065
- Adresa: `[PLOTËSO RRUGËN]`, Durrës
- Orari: çdo ditë 08:00–21:00
- Telefoni: `[PLOTËSO]`

**Farmaci Shaba – Golem**
- Google Maps: https://maps.app.goo.gl/t3J3nErjazx6x9j98
- Koordinatat: 41.251902, 19.521137
- Adresa: `[PLOTËSO RRUGËN]`, Golem
- Orari: sezonal
  - Vera: çdo ditë 06:00–01:00 (mbyllet pas mesnate)
  - Dimri: `[PLOTËSO]`
  - Bëje orarin sezonal të konfigurueshëm me data fillimi/mbarimi. Logjika "Hapur tani / Mbyllur" duhet të llogarisë saktë orarin që kalon mesnatën.

**Të përgjithshme**
- Email: `[PLOTËSO]`
- Email ku vijnë njoftimet e porosive: `[PLOTËSO]`
- Facebook / Instagram: `[PLOTËSO]`

## 5. Struktura e faqeve

### Header (desktop)
- **Top bar** me ngjyrën primare: email, telefon, dhe "2 farmaci: Durrës & Golem" me link te faqja e farmacive. Në të djathtë, tekst statik: "Dërgesa 300 L · Tërheqje falas në farmaci".
- **Rreshti kryesor:** logo majtas; në qendër kërkimi me dropdown kategorie dhe kërkim live (sugjerime produktesh ndërsa shkruan, me foto dhe çmim); djathtas "Hyr / Regjistrohu" (ose "Llogaria ime" kur je i loguar) dhe ikona e shportës me numrin e artikujve dhe totalin.
- **Mega menu:** Dermokozmetikë · Nëna dhe Fëmija · Suplemente & Vitamina · Farmaci · Markat. Në hover hapet paneli me nënkategoritë në kolona, si te seksioni 6.

### Header (mobile)
- Hamburger menu (kategoritë si accordion), logo në qendër, shporta dhe kërkimi djathtas.
- **Bottom navigation** fikse: Ballina · Kategoritë · Llogaria · Shporta.

### Ballina
1. **Hero statik** (jo slider): një foto e pastër me titull si "Farmacia jote në Durrës dhe Golem", nëntitull "Porosit online, paguaj në dorëzim ose tërhiqe në farmaci" dhe dy butona: "Shiko produktet" dhe "Farmacitë tona".
2. **Shirit me avantazhe** (ikona): Pagesa në dorëzim · Dërgesa 300 L · Tërheqje falas në farmaci · Produkte origjinale · Këshillë nga farmacisti.
3. **Kategoritë kryesore:** 4 karta të mëdha me foto, për 4 kategoritë kryesore.
4. **Produkte të reja:** carousel që mbushet automatikisht me 12 produktet e fundit, me "Shiko të gjitha".
5. **Kërko sipas nevojës:** karta statike me ngjyra pastel që lidhen me nënkategori. Për shembull:
   - Kundër rrudhave → Dermokozmetikë/Fytyra/Kundër Rrudhave
   - Rënia e flokëve → Dermokozmetikë/Flokët/Rënia e Flokëve
   - Akne & lëkurë e yndyrshme
   - Mbrojtja nga dielli
   - Imuniteti
   - Kujdesi për bebin
6. **Markat:** rresht me logot e markave kryesore, që lidhen me faqen e markës.
7. **Farmacitë tona:** dy karta (Durrës, Golem) me adresën, orarin, statusin live "Hapur tani / Mbyllur", butonin "Merr drejtimin" (Google Maps) dhe butonin "Telefono".
8. **Këshilla & Informacion** (opsionale): seksion blogu që **shfaqet vetëm nëse ka artikuj** të publikuar në admin. Nëse s'ka, nuk shfaqet fare.

### Faqja e kategorisë
- Breadcrumb, titulli, përshkrim i shkurtër (SEO).
- Sidebar me filtra: nënkategoritë, marka, gamë çmimi, "Vetëm në gjendje". Në mobile filtrat hapen në drawer.
- Renditja: Më të rejat, Çmimi ↑, Çmimi ↓, A–Z.
- Grid produktesh (4 kolona desktop, 2 mobile) me pagination ose "Shfaq më shumë".
- **Karta e produktit:** foto, marka, emri, përshkrim i shkurtër (2 rreshta), çmimi, çmimi i vjetër me vizë nëse ka zbritje, badge "-20%" që llogaritet automatikisht, butoni "Shto në shportë". Kur s'ka gjendje: "Jashtë gjendjes" dhe butoni i çaktivizuar.

### Faqja e produktit
- Galeri fotosh me zoom, marka (link), emri, çmimi, gjendja, sasia dhe "Shto në shportë".
- Tab-e: Përshkrimi · Mënyra e përdorimit · Përbërësit · Paralajmërime.
- Kuti informuese: "Pagesa në dorëzim · Dërgesa 300 L · Tërheqje falas në Durrës ose Golem".
- Disclaimer i vogël për produktet e kategorisë Farmaci: "Lexoni udhëzimet para përdorimit. Për pyetje konsultohuni me farmacistin."
- "Produkte të ngjashme" nga e njëjta nënkategori.

### Markat
- `/markat`: lista A–Z e të gjitha markave, e grupuar sipas kategorisë kryesore si në seksionin 7.
- `/markat/[slug]`: të gjitha produktet e markës, me filtra.

### Kërkimi
- `/kerko?q=...`: rezultatet me të njëjtin grid dhe filtra. Kërkimi të jetë tolerant ndaj shkronjave ë/e dhe ç/c (p.sh. "kremë" = "kreme").

### Shporta dhe Checkout
- **Shporta:** drawer anësor kur shtohet produkti, plus faqe e plotë `/shporta`.
- **Checkout** (`/checkout`), lejohet edhe pa llogari (guest checkout):
  1. **Të dhënat:** emri, mbiemri, telefoni (i detyrueshëm, format shqiptar), email (opsional për guest).
  2. **Mënyra e marrjes**, me dy opsione:
     - **Dërgesë në adresë – 300 L:** qyteti, adresa, shënim për korrierin.
     - **Tërheqje në farmaci – Falas:** zgjidh **Durrës** ose **Golem**, me adresën dhe orarin e pikës së zgjedhur.
  3. **Pagesa:** vetëm **Cash në dorëzim** (ose cash në farmaci, për tërheqjen). Asnjë opsion tjetër pagese.
  4. **Përmbledhja:** produktet, nëntotali, transporti (300 L ose 0 L), totali.
- **Faqja e konfirmimit:** numri i porosisë (p.sh. `FS-1024`), përmbledhja dhe tekst që e njofton klientin se do ta telefonojmë për konfirmim.
- Email konfirmimi te klienti (nëse ka email) dhe email njoftimi te farmacia për çdo porosi të re.

### Llogaria e klientit
- Regjistrim / hyrje me email dhe fjalëkalim, "Harrova fjalëkalimin". Login me Google opsional.
- `/llogaria`:
  - Porositë e mia (lista dhe detajet, me status)
  - Adresat e ruajtura
  - Të dhënat personale
  - Ndrysho fjalëkalimin
  - Dil
- Në checkout, klienti i loguar i ka të dhënat e paraplotësuara.
- Pas regjistrimit, shporta e guest-it bashkohet me llogarinë.

### Faqe statike
- `/farmacite-tona`: të dy pikat me hartë Google Maps të embeduar, adresën, orarin, telefonin dhe butonin e drejtimit.
- `/rreth-nesh`
- `/kontakt`: formular kontakti (dërgohet me email) dhe të dy farmacitë.
- `/dergesa-dhe-pagesa`
- `/kthimet`: politika e kthimeve
- `/pyetje-te-shpeshta`: FAQ me accordion
- `/privatesia`: politika e privatësisë
- `/kushtet`: kushtet e përdorimit

Teksti i faqeve statike të jetë placeholder profesional në shqip, që e redaktoj më pas.

### Footer
- Kolona: **Farmaci Shaba** (logo, përshkrim i shkurtër, rrjetet sociale) · **Kategoritë** · **Shërbimi i klientit** (Llogaria ime, Dërgesa & pagesa, Kthimet, FAQ, Kontakt) · **Farmacitë tona** (Durrës dhe Golem, me adresë dhe orar).
- Rreshti i fundit: "© [viti] Farmaci Shaba. Të gjitha të drejtat e rezervuara." dhe linket Privatësia · Kushtet.

## 6. Panel admin (`/admin`)

I mbrojtur me rol `admin` në Supabase. I thjeshtë, në shqip, i përdorshëm edhe nga telefoni.

- **Paneli kryesor:** porositë e reja sot, porositë në pritje, totali i ditës dhe i muajit.
- **Porositë:**
  - Lista me filtra: statusi, mënyra e marrjes, pika e tërheqjes, data.
  - Statuset: E re → E konfirmuar → Në dërgim / Gati për tërheqje → E dorëzuar / E tërhequr → E anuluar.
  - Butona "Telefono klientin" dhe "Printo porosinë".
- **Produktet:**
  - CRUD i plotë: emri, slug automatik, marka, kategoritë (produkti mund të jetë në disa nënkategori), çmimi, çmimi i vjetër (opsional), gjendja (në gjendje / jashtë), SKU / barkod, përshkrimi i shkurtër, tab-et, fotot (upload i shumëfishtë në Supabase Storage), aktiv / joaktiv.
  - **Import me CSV** për ngarkim masiv produktesh, me shembull CSV të shkarkueshëm.
  - Fotot vijnë më vonë nga furnitorët, ndaj mbështet produkte pa foto me placeholder të bukur me logon.
- **Kategoritë:** pemë me 3 nivele, me renditje dhe foto për kategoritë kryesore.
- **Markat:** emri, logo, kategoria kryesore.
- **Artikujt (blog):** titulli, foto, përmbajtja, publikuar / draft.
- **Cilësimet:** çmimi i transportit (default 300 L), oraret e pikave (përfshirë sezonin e verës për Golemin), telefonat, email-i i njoftimeve.

## 7. Kategoritë (seed në databazë)

Krijo këtë pemë kategorish me seed script. Slug-et të jenë pa shkronja speciale (ë→e, ç→c).

### 1. Dermokozmetikë
- **Fytyra:** Pastrimi i Fytyrës · Hidratimi · BB Krem & DD Krem · Rrudhat e Para · Kundër Rrudhave · Krem Nate · Serume · Kujdesi ndaj Diellit · Kundër Njollave · Maska & Eksfoliant · Buzët · Sytë · Vajra Bimore · Trajtime Speciale
- **Sipas Llojit të Lëkurës:** Lëkurat e Yndyrshme & Aknet · Lëkura Atopike · Lëkura Sensitive
- **Trupi:** Xhel Dushi · Qumësht Trupi · Gjalpë Trupi · Vajra për Trupin · Eksfoliant · Kujdesi ndaj Diellit · Pas Dielli · Autobronzantë · Deodorant · Tonifikimi i Gjirit · Krem për Duar dhe Këmbë · Sapun · Lëkura Atopike · Lëkura Sensitive · Strija · Dobësim-Celulit-Tonifikim
- **Flokët:** Shampo · Shampo e Thatë · Balsam · Maskë për Flokë · Kujdesi ndaj Diellit · Bojëra Flokësh · Rënia e Flokëve · Psoriazis · Stilim · Trajtime Speciale
- **Këmbët:** Kujdesi për Këmbët · Thembra të Çara
- **Zona Intime:** Pastrues Intim · Peceta · Trajtime Speciale
- **Specifike për Meshkuj**
- **Aromaterapi:** Vajra Esenciale · Vajra Organike
- **Parfume:** Eau de Toilette / Parfum
- **Make Up:** Make Up · Krem Dielli me Ngjyrë · Autobronzantë · Mascara · Për Lëkura me Akne · Korrektor · Shkëlqyes · Buzëkuq · Laps Buzësh · Ton Sysh · Primer · Ruzh · Aksesorë

### 2. Nëna dhe Fëmija
- **Ushqyerja:** Qumësht për Bebe · Ushqime për Bebe · Çajra · Probiotikë · Aksesorë për Ushqimin
- **Kujdesi ndaj Fëmijës:** Koha e Banjës · Pelena · Ndërrimi i Pelenave · Letra të Lagura · Kujdesi i Fytyrës & Lëkurës · Lëkura Atopike · Kujdesi për Gojën · Hunda · Trajtimi i Kolikave · Pickimet nga Insektet · Trajtimi kundër Parazitëve
- **Kujdesi ndaj Nënës:** Suplemente · Strijat dhe Kujdesi ndaj Lëkurës · Ushqimi me Gji · Pompa Gjiri · Higjienë
- **Aksesorë:** Sterilizim & Pastrim · Biberonë · Shishe · Aerosol · Të Ndryshme
- **Mbrojtja ndaj Diellit:** Për Bebe · Për Fëmijë · Pas Dielli
- **Planifikimi Familjar**

### 3. Suplemente & Vitamina
- **Vitamina:** Vitamina A · Vitamina B (B Complex, B1, B2, B3, B5, B6, B7 Biotin, B9 Acid Folik, B12) · Vitamina C · Vitamina D · Vitamina E · Vitamina K · Multivitamina · Omega
- **Minerale & Mikronutrientë:** Hekur · Kalcium · Magnez · Zink
- **Vitamina sipas Përdorimit:** Për Rënien e Flokëve · Për Lëkurë · Për Kocka · Për Bebe dhe Fëmijë · Për Adoleshentë · Mbështetja e Imunitetit · Menopauza · 50+ · Prostata
- **Bimë:** Ginkgo Biloba · Ginseng · Boronicë · Echinacea · Valeriana · Superfoods
- **Të Tjera:** Aminoacide · Fermente Laktike · Çajra · Dobësim · Produkte të Bletëve · Shtesa Ushqimore të Veçanta

### 4. Farmaci
- **Barna pa Recetë (OTC):** Dhimbje (Analgjezikë) · Temperaturë (Antipiretikë) · Sistemi Kardiovaskular
- **Trakti Respirator:** Kollë · Karamele për Fyt · Spraj
- **Kujdesi ndaj Këmbëve:** Kujdesi ndaj Këmbëve · Kallo · Trajtimi i Mykut · Këmbë të Lodhura & të Rënduara · Diabetikët
- **Diabeti:** Monitorues të Diabetit · Fisha për Matjen e Glukozës · Gjilpëra (Lanceta) · Shtesa Ushqimore
- **Mirëqenia Seksuale:** Kondom · Lubrifikant · Suplemente · Shëndeti Femëror · Planifikimi Familjar
- **Trakti Gastrointestinal:** Laksativë · Hemorroide · Përmirësues të Tretjes
- **Monitoruesit e Shëndetit:** Peshore · Aparate Tensioni · Aerosole dhe Lagështues · Ambienti · Termometra · Teste Shtatzënie
- **Ndihma e Parë:** Djegiet · Kutia e Ndihmës së Parë · Nxirje, Mavijosje · Pickimet · Plagët
- **Të Tjera:** Kujdesi ndaj Syrit (Lot Natyral) · Kujdesi ndaj Gojës (Furça Dhëmbësh, Fill Dentar & Furça Interdentare, Pasta Dhëmbësh, Shpëlarës për Gojën, Të Ndryshme) · Produkte për Veshë · Dhimbje Muskulare & Hematoma

**Shënim:** website-i shet vetëm produkte pa recetë. Mos krijo kategori ose funksion për barna me recetë.

## 8. Markat (seed)

- **Dermokozmetikë:** A-Derma, Aesthetico, Altruist, Apivita, Avene, Biobalance, Bioclin, Bioderma, Bionike, Bioscalin, Caudalie, CeraVe, Cetaphil, COSRX, Dermastir, Dermedic, Ducray, Embryolisse, Fillerina, Filorga, Frezyderm, Froika, Geek & Gorgeous, Germaine de Capuccini, Jowae, Klorane, Korff, Korff Make Up, La Roche Posay, Lierac, M.A.D, MartiDerm, Neostrata, Noreva, Novexpert, Nuxe, Onagrine, Pharmaceris, Phyto, Rilastil, Roydermal, RvB Lab, SKIN1004, Skincode, Skintegra, Teoxane, The Ordinary, Toskani
- **Kujdes për fëmijët:** Abena, Agnotis, Aptamil, Avent, Babiators, Bambo Nature, BB Ecologic, Chicco, Collef, Ecolunes, Fontenoce, Frezyderm Baby, Hipp, Holle, Kendamil, Kokoso Baby, Kit & Kin, Matchstick Monkey, Mustela, Natursutten, Noy Noy, NUK, Nutriben, Ordesa, Pharmasept, Pingo, Plasmon, Sophie La Girafe, Suavinex, Tommee Tippee, Trudi, Twistshake
- **Suplemente:** ATC, Buona, DoppelHerz, ESI, Jamieson, Natures Aid, Now, Power of Nature, PromoPharma, Solgar, Vitabiotics
- **Farmaci:** Curaprox, Curasept, Durex, Dr. Ciccarelli, Emoform, Forma-Derma, GlaxoSmithKline, iHealth, Lacalut, Natracare, Odontovax, Omron, Pic

## 9. Të dhëna demo

Krijo rreth 30 produkte demo të shpërndara në të 4 kategoritë kryesore, me emra realistë, çmime realiste në lekë dhe placeholder për foto. T'i fshij lehtë më vonë, me një flag `is_demo` ose me një script.

## 10. SEO dhe SEO lokale

- Meta title dhe description në shqip për çdo faqe, të gjeneruara automatikisht për produktet dhe kategoritë.
- URL në shqip: `/kategori/dermokozmetike/fytyra/serume`, `/produkt/[slug]`, `/markat/[slug]`.
- **Schema.org JSON-LD:**
  - `Pharmacy` për secilën pikë (emri, adresa, geo, orari, telefoni)
  - `Organization` për brandin
  - `Product` me `Offer` në ALL për çdo produkt
  - `BreadcrumbList`
- `sitemap.xml` dinamik dhe `robots.txt`.
- Open Graph tags për ndarje në Facebook dhe WhatsApp.
- Emri, adresa dhe telefoni duhet të jenë identikë kudo në site dhe të njëjtë me Google Business Profile, nga file-i i konfigurimit.
- Përdor `next/image` për performancë. Lighthouse 90+ në mobile.

## 11. Kërkesa të tjera

- **Mobile-first.** Shumica e klientëve do të vijnë nga telefoni.
- Banner i thjeshtë cookies në shqip.
- Faqe 404 me kërkim dhe link për në kategoritë.
- Accessibility bazë: kontrast, alt text, navigim me tastierë.
- Kodi i organizuar mirë, me README që shpjegon setup-in, variablat `.env` dhe si shtohen produktet.

## 12. Fazat e punës

1. **Setup:** projekti, Tailwind theme, Supabase schema (tabelat: products, categories, product_categories, brands, orders, order_items, profiles, addresses, posts, settings), RLS policies, seed i kategorive, markave dhe produkteve demo.
2. **Frontend publik:** header, mega menu, footer, ballina, kategoria, produkti, markat, kërkimi.
3. **Shporta dhe checkout:** dërgesë 300 L ose tërheqje në Durrës/Golem, cash në dorëzim, email-et.
4. **Llogaria e klientit:** auth, porositë, adresat.
5. **Paneli admin.**
6. **Faqet statike, SEO, schema, sitemap**, kontroll final në mobile.

Pas çdo faze ndalo, më jep përmbledhje të shkurtër dhe prit konfirmimin tim para fazës tjetër.
