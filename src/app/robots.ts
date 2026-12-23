import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/core/seo/site";

export default function robots(): MetadataRoute.Robots {
  // `/sign-in` no se bloquea: si no, los buscadores no podrían leer su `noindex` (AC-37).
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/api"] },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
