// Fila de `chargers` que lee la ficha (`select("*")`, supabase/migrations/0001_schema.sql).
export interface ChargerDetailRow {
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
  efficiency: number | null;
  dimensions: string | null;
  weight_kg: number | null;
  warranty_years: number | null;
  compatibility_notes: string | null;
}
