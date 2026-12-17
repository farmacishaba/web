/**
 * Ballina: banneri dhe kartat e "Kategoritë kryesore". Admini i ndryshon te
 * "Faqja kryesore"; këto janë vlerat kur ende nuk ka ndryshuar asgjë.
 */

export const DEFAULT_HERO =
  "https://res.cloudinary.com/maag6ikr/video/upload/v1797519981/7033928-uhd_3840_2160_25fps.mp4";

/** Fotot fillestare të 4 kategorive kryesore (te public/kategori). */
export const defaultCategoryPhotos: Record<string, { src: string; position: string }> = {
  dermokozmetike: { src: "/kategori/dermokozmetike-hd.jpg", position: "40% 50%" },
  "nena-dhe-femija": { src: "/kategori/nena-dhe-femija-hd.jpg", position: "70% 50%" },
  "suplemente-vitamina": { src: "/kategori/suplemente-vitamina-hd.jpg", position: "50% 50%" },
  farmaci: { src: "/kategori/farmaci-hd.jpg", position: "45% 50%" },
};

/** Një kartë në ballinë. `title` dhe `image` bosh = emri dhe fotoja e kategorisë. */
export type HomeCard = { categoryId: string; title: string; image: string };

export const MAX_HOME_CARDS = 8;
