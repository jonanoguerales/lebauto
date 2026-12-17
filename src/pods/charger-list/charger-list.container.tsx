import { getChargers } from "./api/charger-list.api";
import { mapChargerRowsToListItems } from "./charger-list.mappers";
import { ChargerList } from "./charger-list.component";

// getChargers está cacheada ('use cache' + cacheLife("hours")), así que el listado entra en el prerender y
// /cargadores sigue siendo estática (○) con revalidate 1h / expire 1d.
export async function ChargerListContainer() {
  const rows = await getChargers();

  return <ChargerList chargers={mapChargerRowsToListItems(rows)} />;
}
