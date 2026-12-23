import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/common/components/ui/tabs";
import { getTechnicalGroups } from "../car-detail.specs";
import type { CarDetail } from "../car-detail.vm";
import CarTechnicalDetails from "./CarTechnicalDetails";

const PANEL = "p-4 bg-muted/30 rounded-md mt-2";

// Descripción y detalles técnicos (AC-9). Pestañas solo si hay contenido para las dos; con uno de los dos, un bloque con
// su título (una pestaña sola no elige nada), y sin ninguno, nada.
export function CarDescriptionTabs({ car }: { car: CarDetail }) {
  const hasDetails = getTechnicalGroups(car).length > 0;

  if (car.description && hasDetails) {
    return (
      <Tabs defaultValue="descripcion">
        <TabsList aria-label="Información del vehículo" className="w-full grid grid-cols-2">
          <TabsTrigger value="descripcion" className="text-slate-600">Descripción</TabsTrigger>
          <TabsTrigger value="detalles" className="text-slate-600">Detalles técnicos</TabsTrigger>
        </TabsList>
        <TabsContent value="descripcion" className={PANEL}>
          <p>{car.description}</p>
        </TabsContent>
        <TabsContent value="detalles" className={PANEL}>
          <CarTechnicalDetails car={car} />
        </TabsContent>
      </Tabs>
    );
  }

  if (!car.description && !hasDetails) return null;

  return (
    <>
      <h2 className="text-xl font-semibold">{car.description ? "Descripción" : "Detalles técnicos"}</h2>
      <div className={PANEL}>
        {car.description ? <p>{car.description}</p> : <CarTechnicalDetails car={car} headingLevel="h3" />}
      </div>
    </>
  );
}
