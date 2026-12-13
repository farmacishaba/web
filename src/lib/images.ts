// Cilat linke fotosh pranohen. `next/image` hap vetëm adresat e lejuara te
// next.config.ts, ndaj një link tjetër do ta prishte faqen.

const CLOUDINARY = "https://res.cloudinary.com/";

export const imageLinkHelp =
  "Vendosni linkun e fotos nga Cloudinary: fillon me https://res.cloudinary.com/";

export function isImageLink(url: string) {
  if (url.length > 500 || /\s/.test(url)) return false;
  if (url.startsWith(CLOUDINARY)) return url.length > CLOUDINARY.length;
  // Fotot e ngarkuara më parë në Supabase Storage mbeten të vlefshme.
  const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return !!supabase && url.startsWith(`${supabase}/storage/v1/object/public/`);
}
