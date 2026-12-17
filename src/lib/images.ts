// Cilat linke fotosh dhe videosh pranohen. `next/image` hap vetëm adresat e
// lejuara te next.config.ts, ndaj një link tjetër do ta prishte faqen.

const CLOUDINARY = "https://res.cloudinary.com/";

export const imageLinkHelp =
  "Vendosni linkun e fotos nga Cloudinary: fillon me https://res.cloudinary.com/";
export const mediaLinkHelp =
  "Vendosni linkun e fotos ose videos nga Cloudinary: fillon me https://res.cloudinary.com/";

function isAllowedLink(url: string) {
  if (url.length > 500 || /\s/.test(url)) return false;
  if (url.startsWith(CLOUDINARY)) return url.length > CLOUDINARY.length;
  // Fotot e ngarkuara më parë në Supabase Storage mbeten të vlefshme.
  const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return !!supabase && url.startsWith(`${supabase}/storage/v1/object/public/`);
}

export function isVideoLink(url: string) {
  return /\/video\/upload\//.test(url) || /\.(mp4|webm|mov|m4v)(\?|$)/i.test(url);
}

/** Vetëm foto (produkte, kategori, marka). */
export function isImageLink(url: string) {
  return isAllowedLink(url) && !isVideoLink(url);
}

/** Foto ose video Cloudinary (banneri i ballinës). */
export function isMediaLink(url: string) {
  return isAllowedLink(url) && (!isVideoLink(url) || url.startsWith(CLOUDINARY));
}

/** Shton një transformim Cloudinary pas "/upload/", p.sh. "q_auto,w_1280". */
export function cloudinary(url: string, transform: string) {
  return url.startsWith(CLOUDINARY) ? url.replace("/upload/", `/upload/${transform}/`) : url;
}

/** Fotoja e parë e videos, që shfaqet derisa videoja të ngarkohet. */
export function videoPoster(url: string, width = 1280) {
  if (!url.startsWith(CLOUDINARY)) return undefined;
  return cloudinary(url, `so_0,w_${width},f_jpg,q_auto`).replace(/\.\w+(\?.*)?$/, ".jpg");
}
