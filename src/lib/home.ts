/**
 * Fotot fillestare të 4 kategorive kryesore në ballinë (te public/kategori).
 * Kur admini vendos një foto te "Faqja kryesore", ajo ka përparësi.
 */
export const defaultCategoryPhotos: Record<string, { src: string; position: string }> = {
  dermokozmetike: { src: "/kategori/dermokozmetike-hd.jpg", position: "40% 50%" },
  "nena-dhe-femija": { src: "/kategori/nena-dhe-femija-hd.jpg", position: "70% 50%" },
  "suplemente-vitamina": { src: "/kategori/suplemente-vitamina-hd.jpg", position: "50% 50%" },
  farmaci: { src: "/kategori/farmaci-hd.jpg", position: "45% 50%" },
};
