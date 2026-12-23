"use client";

import { startTransition, useOptimistic, useState } from "react";
import { PlusCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/common/components/ui/button";
import { DashboardHeader } from "@/layouts/dashboard";
import {
  createFeatureAction,
  deleteFeatureAction,
  updateFeatureAction,
} from "../api/dashboard-features.actions";
import { FEATURE_MESSAGES, type FeatureOperation } from "../dashboard-features.messages";
import { applyFeatureChange, type FeatureChange } from "../dashboard-features.table";
import type { Feature, FeatureActionResult } from "../dashboard-features.vm";
import { FeatureFormDialog } from "./FeatureFormDialog";
import { FeaturesTable } from "./FeatureTable";

interface FeaturesManagerProps {
  initialFeatures: Feature[];
  loadFailed: boolean;
}

// Isla de cliente del CRUD de características (estado de la tabla, diálogo y avisos). Los datos llegan del
// container de servidor y los cambios van por Server Actions. El encabezado va dentro porque su botón abre el
// diálogo. Cada cambio se ve al instante (useOptimistic) y se confirma, o se deshace, con el resultado.
export function FeaturesManager({ initialFeatures, loadFailed }: FeaturesManagerProps) {
  const [features, setFeatures] = useState(initialFeatures);
  const [optimisticFeatures, addOptimistic] = useOptimistic(features, applyFeatureChange);
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
  // Altas aún sin confirmar (solo existen en el estado optimista): no se pueden editar ni eliminar todavía.
  const confirmedIds = new Set(features.map((f) => f.id));
  const isPending = (id: string) => !confirmedIds.has(id);

  // Resuelve `true` si el servidor confirmó el cambio. El diálogo o la fila que se edita siguen abiertos hasta entonces y
  // solo se cierran si se guardó, así que un error no hace perder lo escrito. `optimistic` es `null` al editar: la fila ya
  // muestra el campo con el nombre nuevo.
  function mutate<T>(
    operation: FeatureOperation,
    optimistic: FeatureChange | null,
    action: () => Promise<FeatureActionResult<T>>,
    confirmed: (data: T) => FeatureChange,
  ): Promise<boolean> {
    const messages = FEATURE_MESSAGES[operation];
    return new Promise((resolve) => {
      startTransition(async () => {
        if (optimistic) addOptimistic(optimistic);
        try {
          const result = await action();
          if (!result.ok) {
            toast.error("Error", { description: result.error });
            return resolve(false);
          }
          startTransition(() => setFeatures((prev) => applyFeatureChange(prev, confirmed(result.data))));
          toast.success(messages.success.title, { description: messages.success.description });
          resolve(true);
        } catch {
          toast.error("Error", { description: messages.unexpected });
          resolve(false);
        }
      });
    });
  }

  const handleCreate = (name: string) =>
    mutate(
      "create",
      { type: "create", feature: { id: crypto.randomUUID(), name } },
      () => createFeatureAction({ name }),
      (feature) => ({ type: "create", feature }),
    );

  const handleEdit = (id: string, name: string) =>
    mutate(
      "update",
      null,
      () => updateFeatureAction({ id, name }),
      (feature) => ({ type: "update", id: feature.id, name: feature.name }),
    );

  const handleDelete = (id: string) =>
    void mutate("delete", { type: "delete", id }, () => deleteFeatureAction(id), () => ({ type: "delete", id }));

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Gestión de Características"
        description="Administra las características disponibles"
        action={
          <Button onClick={() => setIsFormDialogOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" aria-hidden="true" />
            Añadir Característica
          </Button>
        }
      />

      {loadFailed && (
        <p role="alert" className="text-sm text-destructive-text">
          {FEATURE_MESSAGES.loadFailed}
        </p>
      )}

      <FeaturesTable
        features={optimisticFeatures}
        isPending={isPending}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <FeatureFormDialog open={isFormDialogOpen} onOpenChange={setIsFormDialogOpen} onSave={handleCreate} />
    </div>
  );
}
