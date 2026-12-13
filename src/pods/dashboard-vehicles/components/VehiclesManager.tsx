"use client";

import { startTransition, useOptimistic, useState, Suspense } from "react";
import { DashboardHeader } from "@/layouts/dashboard";
import { Button } from "@/common/components/ui/button";
import { PlusCircle } from "lucide-react";
import { toast } from "sonner";
import { updateCar } from "../api/dashboard-vehicles.legacy";
import { createCarAction, deleteCarAction, refreshCarAction, updateCarAction } from "../api/dashboard-vehicles.actions";
import { toOptimisticVehicle } from "../dashboard-vehicles.form";
import { VEHICLE_MESSAGES, type VehicleOperation } from "../dashboard-vehicles.messages";
import { applyVehicleChange, patchVehicle, type VehicleChange } from "../dashboard-vehicles.list";
import type { VehicleFormValues } from "../dashboard-vehicles.schema";
import type { Car, VehicleActionResult } from "../dashboard-vehicles.vm";
import { VehiclesTable } from "./VehiclesTable";
import { VehicleFormDialog } from "./vehicle-form/VehicleFormDialog";
import { ImageManagerDialog } from "./ImageManagerDialog";
import { FeaturesManagerDialog } from "./FeaturesManagerDialog";

interface VehiclesManagerProps {
  initialVehicles: Car[];
  loadFailed: boolean;
}

// Isla de cliente del CRUD de vehículos (estado de la tabla, diálogos y avisos). Los datos llegan del container de
// servidor. El encabezado va dentro porque su botón abre el diálogo. Alta, edición y borrado van por Server Actions
// y se ven al instante (useOptimistic); imágenes y características siguen en el navegador hasta T-15c2.
export function VehiclesManager({ initialVehicles, loadFailed }: VehiclesManagerProps) {
  const [vehicles, setVehicles] = useState(initialVehicles);
  const [optimisticVehicles, addOptimistic] = useOptimistic(vehicles, applyVehicleChange);
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
  const [isImageDialogOpen, setIsImageDialogOpen] = useState(false);
  const [isFeaturesDialogOpen, setIsFeaturesDialogOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Car | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<Car | null>(null);
  // Cada apertura monta el diálogo de nuevo (otra `key`) para que el formulario empiece con los datos correctos.
  const [formDialogKey, setFormDialogKey] = useState(0);
  // Altas aún sin confirmar (solo existen en el estado optimista): no se pueden editar ni eliminar todavía.
  const confirmedIds = new Set(vehicles.map((v) => v.id));
  const isPending = (id: string) => !confirmedIds.has(id);

  // Resuelve `true` si el servidor confirmó el cambio. El diálogo sigue abierto (con «Guardando...») hasta entonces
  // y solo se cierra si se guardó, así que un error no hace perder lo escrito.
  function mutate<T>(
    operation: VehicleOperation,
    optimistic: VehicleChange,
    action: () => Promise<VehicleActionResult<T>>,
    confirmed: (data: T) => VehicleChange,
  ): Promise<boolean> {
    const messages = VEHICLE_MESSAGES[operation];
    return new Promise((resolve) => {
      startTransition(async () => {
        addOptimistic(optimistic);
        try {
          const result = await action();
          if (!result.ok) {
            toast.error(messages.errorTitle, { description: result.error });
            return resolve(false);
          }
          startTransition(() => setVehicles((prev) => applyVehicleChange(prev, confirmed(result.data))));
          toast.success(messages.success.title, { description: messages.success.description });
          resolve(true);
        } catch {
          toast.error(messages.errorTitle, { description: messages.unexpected });
          resolve(false);
        }
      });
    });
  }

  const openForm = (vehicle: Car | null) => {
    setEditingVehicle(vehicle);
    setFormDialogKey((key) => key + 1);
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

  const handleSaveVehicle = async (values: VehicleFormValues) => {
    const previous = editingVehicle;
    const saved = previous
      ? await mutate(
          "update",
          { type: "update", vehicle: toOptimisticVehicle(values, previous.id, previous) },
          () => updateCarAction({ ...values, id: previous.id }),
          (vehicle) => ({ type: "update", vehicle }),
        )
      : await mutate(
          "create",
          { type: "create", vehicle: toOptimisticVehicle(values, crypto.randomUUID(), null) },
          () => createCarAction(values),
          (vehicle) => ({ type: "create", vehicle }),
        );
    if (saved) setIsFormDialogOpen(false);
  };

  const handleSaveImages = async (images: string[]) => {
    if (!selectedVehicle) return;
    try {
      const updatedVehicle = await updateCar(selectedVehicle.id, { images: [...images] });
      if (updatedVehicle) {
        setVehicles((prev) => patchVehicle(prev, selectedVehicle.id, { images: updatedVehicle.images || [] }));
        // Documento del chatbot y caché; sus fallos se registran en el servidor.
        void refreshCarAction(selectedVehicle.id).catch(() => {});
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
        void refreshCarAction(selectedVehicle.id).catch(() => {});
        toast.success("Características actualizadas", { description: "Las características del vehículo han sido actualizadas correctamente." });
      } else {
        toast.error("Error", { description: "No se pudieron actualizar las características. Inténtalo de nuevo." });
      }
    } catch (error) {
      console.error("Error saving features:", error);
      toast.error("Error", { description: "Ocurrió un error al guardar las características." });
    }
  };

  const handleDelete = (id: string) =>
    void mutate("delete", { type: "delete", id }, () => deleteCarAction(id), () => ({ type: "delete", id }));

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Gestión de Vehículos"
        description="Administra tu inventario de vehículos"
        action={
          <Button onClick={() => openForm(null)}>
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
        isPending={isPending}
        onEdit={openForm}
        onDelete={handleDelete}
        onManageImages={handleManageImages}
        onManageFeatures={handleManageFeatures}
      />

      {/* El formulario usa el año actual (new Date()) al renderizar: con Cache Components se aísla en <Suspense>.
          El diálogo empieza cerrado, así que el fallback vacío tiene la misma forma. */}
      <Suspense fallback={null}>
        <VehicleFormDialog
          key={formDialogKey}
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
