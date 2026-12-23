import type { MetadataRoute } from "next";
import { getSitemapRows } from "./api/sitemap.api";
import { buildSitemap } from "./sitemap.mappers";

export async function getSitemap(): Promise<MetadataRoute.Sitemap> {
  const [cars, chargers] = await Promise.all([getSitemapRows("cars"), getSitemapRows("chargers")]);
  return buildSitemap(cars, chargers);
}
