// Kategoritë dhe markat fillestare. Pas ndryshimeve: npm run db:seed-sql

/**
 * Pema: [emri, [fëmijët]]. Maksimumi 3 nivele, ndaj "Vitamina B" dhe
 * "Kujdesi ndaj Gojës" janë grupe më vete në nivelin 2.
 */
export const categories = [
  ["Dermokozmetikë", [
    ["Fytyra", [
      "Pastrimi i Fytyrës", "Hidratimi", "BB Krem & DD Krem", "Rrudhat e Para",
      "Kundër Rrudhave", "Krem Nate", "Serume", "Kujdesi ndaj Diellit",
      "Kundër Njollave", "Maska & Eksfoliant", "Buzët", "Sytë", "Vajra Bimore",
      "Trajtime Speciale",
    ]],
    ["Sipas Llojit të Lëkurës", [
      "Lëkurat e Yndyrshme & Aknet", "Lëkura Atopike", "Lëkura Sensitive",
    ]],
    ["Trupi", [
      "Xhel Dushi", "Qumësht Trupi", "Gjalpë Trupi", "Vajra për Trupin",
      "Eksfoliant", "Kujdesi ndaj Diellit", "Pas Dielli", "Autobronzantë",
      "Deodorant", "Tonifikimi i Gjirit", "Krem për Duar dhe Këmbë", "Sapun",
      "Lëkura Atopike", "Lëkura Sensitive", "Strija",
      "Dobësim-Celulit-Tonifikim",
    ]],
    ["Flokët", [
      "Shampo", "Shampo e Thatë", "Balsam", "Maskë për Flokë",
      "Kujdesi ndaj Diellit", "Bojëra Flokësh", "Rënia e Flokëve", "Psoriazis",
      "Stilim", "Trajtime Speciale",
    ]],
    ["Këmbët", ["Kujdesi për Këmbët", "Thembra të Çara"]],
    ["Zona Intime", ["Pastrues Intim", "Peceta", "Trajtime Speciale"]],
    ["Specifike për Meshkuj"],
    ["Aromaterapi", ["Vajra Esenciale", "Vajra Organike"]],
    ["Parfume", ["Eau de Toilette / Parfum"]],
    ["Make Up", [
      "Make Up", "Krem Dielli me Ngjyrë", "Autobronzantë", "Mascara",
      "Për Lëkura me Akne", "Korrektor", "Shkëlqyes", "Buzëkuq", "Laps Buzësh",
      "Ton Sysh", "Primer", "Ruzh", "Aksesorë",
    ]],
  ]],
  ["Nëna dhe Fëmija", [
    ["Ushqyerja", [
      "Qumësht për Bebe", "Ushqime për Bebe", "Çajra", "Probiotikë",
      "Aksesorë për Ushqimin",
    ]],
    ["Kujdesi ndaj Fëmijës", [
      "Koha e Banjës", "Pelena", "Ndërrimi i Pelenave", "Letra të Lagura",
      "Kujdesi i Fytyrës & Lëkurës", "Lëkura Atopike", "Kujdesi për Gojën",
      "Hunda", "Trajtimi i Kolikave", "Pickimet nga Insektet",
      "Trajtimi kundër Parazitëve",
    ]],
    ["Kujdesi ndaj Nënës", [
      "Suplemente", "Strijat dhe Kujdesi ndaj Lëkurës", "Ushqimi me Gji",
      "Pompa Gjiri", "Higjienë",
    ]],
    ["Aksesorë", [
      "Sterilizim & Pastrim", "Biberonë", "Shishe", "Aerosol", "Të Ndryshme",
    ]],
    ["Mbrojtja ndaj Diellit", ["Për Bebe", "Për Fëmijë", "Pas Dielli"]],
    ["Planifikimi Familjar"],
  ]],
  ["Suplemente & Vitamina", [
    ["Vitamina", [
      "Vitamina A", "Vitamina C", "Vitamina D", "Vitamina E", "Vitamina K",
      "Multivitamina", "Omega",
    ]],
    ["Vitamina B", [
      "B Complex", "Vitamina B1", "Vitamina B2", "Vitamina B3", "Vitamina B5",
      "Vitamina B6", "Vitamina B7 (Biotin)", "Vitamina B9 (Acid Folik)",
      "Vitamina B12",
    ]],
    ["Minerale & Mikronutrientë", ["Hekur", "Kalcium", "Magnez", "Zink"]],
    ["Vitamina sipas Përdorimit", [
      "Për Rënien e Flokëve", "Për Lëkurë", "Për Kocka", "Për Bebe dhe Fëmijë",
      "Për Adoleshentë", "Mbështetja e Imunitetit", "Menopauza", "50+",
      "Prostata",
    ]],
    ["Bimë", [
      "Ginkgo Biloba", "Ginseng", "Boronicë", "Echinacea", "Valeriana",
      "Superfoods",
    ]],
    ["Të Tjera", [
      "Aminoacide", "Fermente Laktike", "Çajra", "Dobësim",
      "Produkte të Bletëve", "Shtesa Ushqimore të Veçanta",
    ]],
  ]],
  ["Farmaci", [
    ["Barna pa Recetë (OTC)", [
      "Dhimbje (Analgjezikë)", "Temperaturë (Antipiretikë)",
      "Sistemi Kardiovaskular",
    ]],
    ["Trakti Respirator", ["Kollë", "Karamele për Fyt", "Spraj"]],
    ["Kujdesi ndaj Këmbëve", [
      "Kujdesi ndaj Këmbëve", "Kallo", "Trajtimi i Mykut",
      "Këmbë të Lodhura & të Rënduara", "Diabetikët",
    ]],
    ["Diabeti", [
      "Monitorues të Diabetit", "Fisha për Matjen e Glukozës",
      "Gjilpëra (Lanceta)", "Shtesa Ushqimore",
    ]],
    ["Mirëqenia Seksuale", [
      "Kondom", "Lubrifikant", "Suplemente", "Shëndeti Femëror",
      "Planifikimi Familjar",
    ]],
    ["Trakti Gastrointestinal", [
      "Laksativë", "Hemorroide", "Përmirësues të Tretjes",
    ]],
    ["Monitoruesit e Shëndetit", [
      "Peshore", "Aparate Tensioni", "Aerosole dhe Lagështues", "Ambienti",
      "Termometra", "Teste Shtatzënie",
    ]],
    ["Ndihma e Parë", [
      "Djegiet", "Kutia e Ndihmës së Parë", "Nxirje, Mavijosje", "Pickimet",
      "Plagët",
    ]],
    ["Kujdesi ndaj Gojës", [
      "Furça Dhëmbësh", "Fill Dentar & Furça Interdentare", "Pasta Dhëmbësh",
      "Shpëlarës për Gojën", "Të Ndryshme",
    ]],
    ["Të Tjera", [
      "Kujdesi ndaj Syrit (Lot Natyral)", "Produkte për Veshë",
      "Dhimbje Muskulare & Hematoma",
    ]],
  ]],
];

/** Markat sipas kategorisë kryesore. */
export const brands = {
  "Dermokozmetikë": [
    "A-Derma", "Aesthetico", "Altruist", "Apivita", "Avene", "Biobalance",
    "Bioclin", "Bioderma", "Bionike", "Bioscalin", "Caudalie", "CeraVe",
    "Cetaphil", "COSRX", "Dermastir", "Dermedic", "Ducray", "Embryolisse",
    "Fillerina", "Filorga", "Frezyderm", "Froika", "Geek & Gorgeous",
    "Germaine de Capuccini", "Jowae", "Klorane", "Korff", "Korff Make Up",
    "La Roche Posay", "Lierac", "M.A.D", "MartiDerm", "Neostrata", "Noreva",
    "Novexpert", "Nuxe", "Onagrine", "Pharmaceris", "Phyto", "Rilastil",
    "Roydermal", "RvB Lab", "SKIN1004", "Skincode", "Skintegra", "Teoxane",
    "The Ordinary", "Toskani",
  ],
  "Nëna dhe Fëmija": [
    "Abena", "Agnotis", "Aptamil", "Avent", "Babiators", "Bambo Nature",
    "BB Ecologic", "Chicco", "Collef", "Ecolunes", "Fontenoce",
    "Frezyderm Baby", "Hipp", "Holle", "Kendamil", "Kokoso Baby", "Kit & Kin",
    "Matchstick Monkey", "Mustela", "Natursutten", "Noy Noy", "NUK",
    "Nutriben", "Ordesa", "Pharmasept", "Pingo", "Plasmon",
    "Sophie La Girafe", "Suavinex", "Tommee Tippee", "Trudi", "Twistshake",
  ],
  "Suplemente & Vitamina": [
    "ATC", "Buona", "DoppelHerz", "ESI", "Jamieson", "Natures Aid", "Now",
    "Power of Nature", "PromoPharma", "Solgar", "Vitabiotics",
  ],
  "Farmaci": [
    "Curaprox", "Curasept", "Durex", "Dr. Ciccarelli", "Emoform",
    "Forma-Derma", "GlaxoSmithKline", "iHealth", "Lacalut", "Natracare",
    "Odontovax", "Omron", "Pic",
  ],
};

/** Markat që shfaqen në ballinë. */
export const featuredBrands = [
  "Avene", "Bioderma", "CeraVe", "La Roche Posay", "Apivita", "Mustela",
  "Chicco", "Avent", "Solgar", "DoppelHerz", "Curaprox", "Omron",
];
