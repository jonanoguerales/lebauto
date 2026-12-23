"use server";

import { getCachedStockModels } from "./chatbot.api";

// Marcas y modelos en venta, para entender lo que se escribe en el chat (AC-38). Solo datos públicos y sin argumentos.
// Se pide al buscar, y no al pintar la página, para no añadir la lista del stock a todas las rutas públicas.
export async function getStockModels() {
  return getCachedStockModels();
}
