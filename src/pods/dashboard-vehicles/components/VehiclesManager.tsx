"use client";

import { startTransition, useOptimistic, useState, Suspense } from "react";
import { DashboardHeader } from "@/layouts/dashboard";
import { Button } from "@/common/components/ui/button";
import { PlusCircle } from "lucide-react";
import { toast } from "sonner";
import { createCarAction, deleteCarAction, updateCarAction } from "../api/dashboard-vehicles.actions";
import { saveCarFeaturesAction } from "../api/dashboard-vehicles.features.actions";
import { saveCarImagesAction } from "../api/dashboard-vehicles.images.actions";
import { toOptimisticVehicle } from "../dashboard-vehicles.form";
import { VEHICLE_MESSAGES, type VehicleMutation } from "../dashboard-vehicles.messages";
import { applyVehicleChange, type VehicleChange } from "../dashboard-vehicles.list";
import type { VehicleFormValues } from "../dashboard-vehicles.schema";
import type { Car, Feature, VehicleActionResult } from "../dashboard-vehicles.vm";
import { VehiclesTable } from "./VehiclesTable";
import { VehicleFormDialog } from "./vehicle-form/VehicleFormDialog";
import { ImageManagerDialog } from "./ImageManagerDialog";
import { FeaturesManagerDialog } from "./FeaturesManagerDialog";

interface VehiclesManagerProps {
  initialVehicles: Car[];
  loadFailed: boolean;
  initialFeatures: Feature[];
  featuresLoadFailed: boolean;
}

// Isla de cliente del CRUD de vehículos (estado de la tabla, diálogos y avisos). Los datos llegan del container de
// servidor. El encabezado va dentro porque su botón abre el diálogo. Alta, edición, borrado e imágenes van por Server
// Actions y se ven al instante (useOptimistic), también las imágenes y las características de cada coche.
export function VehiclesManager({ initialVehicles, loadFailed, initialFeatures, featuresLoadFailed }: VehiclesManagerProps) {
  const [vehicles, setVehicles] = useState(initialVehicles);
  const [optimisticVehicles, addOptimistic] = useOptimistic(vehicles, applyVehicleChange);
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
  const [isImageDialogOpen, setIsImageDialogOpen] = useState(false);
  const [isFeaturesDialogOpen, setIsFeaturesDialogOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Car | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<Car | null>(null);
  // Todas las características (llegan del container); las que se crean desde el diálogo se añaden aquí.
  const [features, setFeatures] = useState(initialFeatures);
  const [featuresDialogKey, setFeaturesDialogKey] = useState(0);
  // Cada apertura monta el diálogo de nuevo (otra `key`) para que el formulario empiece con los datos correctos.
  const [formDialogKey, setFormDialogKey] = useState(0);
  // Altas aún sin confirmar (solo existen en el estado optimista): no se pueden editar ni eliminar todavía.
  const confirmedIds = new Set(vehicles.map((v) => v.id));
  const isPending = (id: string) => !confirmedIds.has(id);

  // Resuelve `true` si el servidor confirmó el cambio. El diálogo sigue abierto (con «Guardando...») hasta entonces
  // y solo se cierra si se guardó, así que un error no hace perder lo escrito.
  function mutate<T>(
    operation: VehicleMutation,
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
    setFeaturesDialogKey((key) => key + 1); // Montado de nuevo: empieza con las características de este coche.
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

  // El diálogo de imágenes sigue abierto (con «Guardando...») hasta que el servidor confirma y solo se cierra si se
  // guardó: así un error no hace perder las imágenes que se acaban de subir.
  const handleSaveImages = async (images: string[]) => {
    if (!selectedVehicle) return;
    const vehicle = selectedVehicle;
    const saved = await mutate(
      "images",
      { type: "update", vehicle: { ...vehicle, images } },
      () => saveCarImagesAction({ carId: vehicle.id, images }),
      (updated) => ({ type: "update", vehicle: updated }),
    );
    if (saved) setIsImageDialogOpen(false);
  };

  const handleSaveFeatures = async (featureIds: string[]) => {
    if (!selectedVehicle) return;
    const vehicle = selectedVehicle;
    const saved = await mutate(
      "features",
      { type: "update", vehicle: { ...vehicle, features: featureIds } },
      () => saveCarFeaturesAction({ carId: vehicle.id, featureIds }),
      (updated) => ({ type: "update", vehicle: updated }),
    );
    if (saved) setIsFeaturesDialogOpen(false);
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
        <p role="alert" className="text-sm text-destructive-text">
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
            key={featuresDialogKey}
            open={isFeaturesDialogOpen}
            onOpenChange={setIsFeaturesDialogOpen}
            vehicle={selectedVehicle}
            features={features}
            loadFailed={featuresLoadFailed}
            onFeatureCreated={(feature) => setFeatures((prev) => [...prev, feature])}
            onSave={handleSaveFeatures}
          />
        </>
      )}
    </div>
  );
}
