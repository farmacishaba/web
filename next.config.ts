import type { NextConfig } from "next";

// Fotot e ngarkuara në Supabase Storage
const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL;

const nextConfig: NextConfig = {
  images: {
    // 85 për fotot e mëdha (kartat e kategorive), 75 për të tjerat.
    qualities: [75, 85],
    // Vetëm për Supabase-in e provës në kompjuterin tuaj.
    dangerouslyAllowLocalIP: !!supabase?.startsWith("http://localhost:"),
    remotePatterns: supabase
      ? [new URL("/storage/v1/object/public/**", supabase)]
      : [],
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
