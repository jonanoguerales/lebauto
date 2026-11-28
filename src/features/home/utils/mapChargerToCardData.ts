import type { ChargerCardData } from "@/common/components/ChargerCard";
import type { Charger } from "@/lib/definitions";

// La portada aún carga los cargadores en el cliente con fetchChargers (tipo Charger, snake_case); hasta que pase
// a su pod (T-10) se adapta aquí al contrato de ChargerCard.
export function mapChargerToCardData(charger: Charger): ChargerCardData {
  return {
    id: charger.id,
    slug: charger.slug ?? undefined,
    name: charger.name,
    brand: charger.brand ?? undefined,
    powerKw: charger.power_kw,
    connectorType: charger.connector_type,
    priceEur: charger.price_eur,
    installationCostEur: charger.installation_cost_eur ?? undefined,
    features: charger.features ?? [],
    description: charger.description ?? undefined,
    imageUrl: charger.image_url ?? undefined,
    category: charger.category,
  };
}
