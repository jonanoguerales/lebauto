"use client";

import { startTransition, useOptimistic, useState, Suspense } from "react";
import { DashboardHeader } from "@/layouts/dashboard";
import { Button } from "@/common/components/ui/button";
import { PlusCircle } from "lucide-react";
import { toast } from "sonner";
import { createCar, updateCar } from "../api/dashboard-vehicles.legacy";
import { deleteCarAction } from "../api/dashboard-vehicles.actions";
import { VEHICLE_MESSAGES } from "../dashboard-vehicles.messages";
import { patchVehicle, removeVehicle, replaceVehicle } from "../dashboard-vehicles.list";
import type { Car } from "../dashboard-vehicles.vm";
import { VehiclesTable } from "./VehiclesTable";
import { VehicleFormDialog } from "./vehicle-form/VehicleFormDialog";
import { ImageManagerDialog } from "./ImageManagerDialog";
import { FeaturesManagerDialog } from "./FeaturesManagerDialog";

interface VehiclesManagerProps {
  initialVehicles: Car[];
  loadFailed: boolean;
}

// Isla de cliente del CRUD de vehículos (estado de la tabla, diálogos y avisos). Los datos llegan del container de
// servidor. El encabezado va dentro porque su botón abre el diálogo. El borrado va por Server Action y se ve al
// instante (useOptimistic); alta, edición, imágenes y características siguen en el navegador hasta T-15c1b/T-15c2.
export function VehiclesManager({ initialVehicles, loadFailed }: VehiclesManagerProps) {
  const [vehicles, setVehicles] = useState(initialVehicles);
  const [optimisticVehicles, removeOptimistic] = useOptimistic(vehicles, removeVehicle);
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
  const [isImageDialogOpen, setIsImageDialogOpen] = useState(false);
  const [isFeaturesDialogOpen, setIsFeaturesDialogOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Car | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<Car | null>(null);

  const handleAddNew = () => {
    setEditingVehicle(null);
    setIsFormDialogOpen(true);
  };

  const handleEdit = (vehicle: Car) => {
    setEditingVehicle(vehicle);
    setIsFormDialogOpen(true);
  };

  const handleManageImages = (vehicle: Car) => {
    setSelectedVehicle(vehicle);
    setIsImageDialogOpen(true);
  };

  const handleManageFeatures = (vehicle: Car) => {
    setSelectedVehicle(vehicle);
    setIsFeaturesDialogOpen(true);
  };

  const handleSaveVehicle = async (vehicle: Car) => {
    try {
      if (editingVehicle) {
        const updatedVehicle = await updateCar(vehicle.id, vehicle);
        if (updatedVehicle) {
          setVehicles((prev) => replaceVehicle(prev, vehicle.id, updatedVehicle));
          toast.success("Vehículo actualizado", { description: "El vehículo ha sido actualizado correctamente." });
        } else {
          toast.error("Error", { description: "No se pudo actualizar el vehículo. Inténtalo de nuevo." });
        }
      } else {
        const newVehicle = await createCar(vehicle);
        if (newVehicle) {
          setVehicles((prev) => [...prev, newVehicle]);
          toast.success("Vehículo añadido", { description: "El vehículo ha sido añadido correctamente." });
        } else {
          toast.error("Error", { description: "No se pudo añadir el vehículo. Inténtalo de nuevo." });
        }
      }
      setIsFormDialogOpen(false);
    } catch (error) {
      console.error("Error saving vehicle:", error);
      toast.error("Error", { description: "Ocurrió un error al guardar el vehículo. Verifica los datos e inténtalo de nuevo." });
    }
  };

  const handleSaveImages = async (images: string[]) => {
    if (!selectedVehicle) return;
    try {
      const updatedVehicle = await updateCar(selectedVehicle.id, { images: [...images] });
      if (updatedVehicle) {
        setVehicles((prev) => patchVehicle(prev, selectedVehicle.id, { images: updatedVehicle.images || [] }));
        toast.success("Imágenes actualizadas", { description: "Las imágenes del vehículo han sido actualizadas correctamente." });
      } else {
        toast.error("Error", { description: "No se pudieron actualizar las imágenes. Inténtalo de nuevo." });
      }
    } catch (error) {
      console.error("Error saving images:", error);
      toast.error("Error", { description: "Ocurrió un error al guardar las imágenes." });
    }
  };

  const handleSaveFeatures = async (features: string[]) => {
    if (!selectedVehicle) return;
    try {
      const updatedVehicle = await updateCar(selectedVehicle.id, { features });
      if (updatedVehicle) {
        setVehicles((prev) => patchVehicle(prev, selectedVehicle.id, { features: updatedVehicle.features || [] }));
        toast.success("Características actualizadas", { description: "Las características del vehículo han sido actualizadas correctamente." });
      } else {
        toast.error("Error", { description: "No se pudieron actualizar las características. Inténtalo de nuevo." });
      }
    } catch (error) {
      console.error("Error saving features:", error);
      toast.error("Error", { description: "Ocurrió un error al guardar las características." });
    }
  };

  // La fila desaparece al momento; si el servidor no lo confirma, vuelve a aparecer con el aviso de error.
  const handleDelete = (id: string) => {
    const messages = VEHICLE_MESSAGES.delete;
    startTransition(async () => {
      removeOptimistic(id);
      try {
        const result = await deleteCarAction(id);
        if (!result.ok) {
          toast.error(messages.errorTitle, { description: result.error });
          return;
        }
        startTransition(() => setVehicles((prev) => removeVehicle(prev, id)));
        toast.success(messages.success.title, { description: messages.success.description });
      } catch {
        toast.error(messages.errorTitle, { description: messages.unexpected });
      }
    });
  };

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Gestión de Vehículos"
        description="Administra tu inventario de vehículos"
        action={
          <Button onClick={handleAddNew}>
            <PlusCircle className="mr-2 h-4 w-4" aria-hidden="true" />
            Añadir vehículo
          </Button>
        }
      />

      {loadFailed && (
        <p role="alert" className="text-sm text-destructive">
          {VEHICLE_MESSAGES.loadFailed}
        </p>
      )}

      <VehiclesTable
        vehicles={optimisticVehicles}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onManageImages={handleManageImages}
        onManageFeatures={handleManageFeatures}
      />

      {/* El formulario usa el año actual (new Date()) al renderizar: con Cache Components se aísla en <Suspense>.
          El diálogo empieza cerrado, así que el fallback vacío tiene la misma forma. */}
      <Suspense fallback={null}>
        <VehicleFormDialog
          open={isFormDialogOpen}
          onOpenChange={setIsFormDialogOpen}
          vehicle={editingVehicle}
          onSave={handleSaveVehicle}
        />
      </Suspense>

      {selectedVehicle && (
        <>
          <ImageManagerDialog
            open={isImageDialogOpen}
            onOpenChange={setIsImageDialogOpen}
            vehicle={selectedVehicle}
            onSave={handleSaveImages}
          />

          <FeaturesManagerDialog
            open={isFeaturesDialogOpen}
            onOpenChange={setIsFeaturesDialogOpen}
            vehicle={selectedVehicle}
            onSave={handleSaveFeatures}
          />
        </>
      )}
    </div>
  );
}
