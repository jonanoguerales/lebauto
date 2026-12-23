import ChargerCard from "@/common/components/ChargerCard";
import type { ChargerListItem } from "./charger-list.vm";

interface ChargerListProps {
  chargers: ChargerListItem[];
}

// Sin estado ni efectos: Server Component (no hay filtros ni pestañas en el listado).
export function ChargerList({ chargers }: ChargerListProps) {
  if (chargers.length === 0) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold mb-4">No hay cargadores disponibles</h2>
        <p className="text-muted-foreground">
          Vuelve a intentarlo más tarde o contacta con nosotros para más información.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <section className="flex-1" aria-labelledby="charger-list-title">
        {/* Título solo para lectores de pantalla: las tarjetas son `h3` y sin él el orden saltaría de h1 a h3. */}
        <h2 id="charger-list-title" className="sr-only">
          Cargadores disponibles
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {chargers.map((charger) => (
            <ChargerCard key={charger.id} charger={charger} />
          ))}
        </div>
      </section>
    </div>
  );
}
