import type { MetadataRoute } from "next";
import { absolute } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/llogaria", "/checkout", "/porosia-u-krye", "/api/", "/auth/"],
    },
    sitemap: absolute("/sitemap.xml"),
  };
}
