import { getElectricVehicles, getHomeChargers } from "./api/home.api";
import { mapChargerRowsToVm, mapElectricVehicleRowsToVm } from "./home.mappers";
import { Home } from "./home.component";

// Las dos lecturas están cacheadas ('use cache' + cacheLife("minutes")), así que entran en el prerender y la
// portada sigue siendo estática (○) sin <Suspense>: los datos llegan en el HTML, también sin JavaScript.
export async function HomeContainer() {
  const [vehicleRows, chargerRows] = await Promise.all([getElectricVehicles(8), getHomeChargers()]);

  return (
    <Home
      electricVehicles={mapElectricVehicleRowsToVm(vehicleRows)}
      chargers={mapChargerRowsToVm(chargerRows)}
    />
  );
}
