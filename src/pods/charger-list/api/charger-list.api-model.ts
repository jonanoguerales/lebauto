// Fila de `chargers` que usa el listado (supabase/migrations/0001_schema.sql). La consulta sigue siendo
// `select("*")` como el antiguo fetchChargers; aquí solo se tipan las columnas que lee la tarjeta.
export interface ChargerListRow {
  id: string;
  slug: string | null;
  name: string;
  brand: string | null;
  power_kw: number;
  connector_type: string;
  price_eur: number;
  installation_cost_eur: number | null;
  features: string[] | null;
  description: string | null;
  image_url: string | null;
  category: "home" | "community" | "business";
}
