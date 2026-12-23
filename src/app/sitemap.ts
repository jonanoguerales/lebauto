import type { MetadataRoute } from "next";
import { getSitemap } from "@/pods/sitemap";

export default function sitemap(): Promise<MetadataRoute.Sitemap> {
  return getSitemap();
}
