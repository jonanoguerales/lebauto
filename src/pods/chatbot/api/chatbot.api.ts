import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/core/cache/tags";
import { createPublicClient } from "@/core/supabase/public";
import type { StockModel } from "../chatbot.search";

/** Marca y modelo de cada coche en venta, sin repetir. Los invalida el CRUD de vehículos (`cars`); un fallo dura poco. */
export async function getCachedStockModels(): Promise<StockModel[]> {
  "use cache";
  cacheTag(CACHE_TAGS.cars);

  const { data, error } = await createPublicClient()
    .from("cars")
    .select("brand, model")
    .overrideTypes<StockModel[], { merge: false }>();
  if (error) {
    console.error("Error fetching stock models:", error);
    cacheLife("minutes");
    return [];
  }
  cacheLife("hours");
  return [...new Map(data.map((car) => [`${car.brand}|${car.model}`, car])).values()];
}
