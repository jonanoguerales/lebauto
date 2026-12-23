"use client";

import { startTransition, useOptimistic, useState } from "react";
import { PlusCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/common/components/ui/button";
import { DashboardHeader } from "@/layouts/dashboard";
import { createChargerAction, deleteChargerAction, updateChargerAction } from "../api/dashboard-chargers.actions";
import { CHARGER_MESSAGES } from "../dashboard-chargers.messages";
import type { ChargerFormValues } from "../dashboard-chargers.schema";
import { applyChargerChange, type ChargerChange } from "../dashboard-chargers.table";
import type { Charger, ChargerActionResult } from "../dashboard-chargers.vm";
import { ChargersTable } from "./ChargersTable";
import { ChargerFormDialog } from "./charger-form/ChargerFormDialog";

interface ChargersManagerProps {
  initialChargers: Charger[];
  loadFailed: boolean;
}

type Operation = "create" | "update" | "delete";

// Isla de cliente del CRUD de cargadores (estado de la tabla, diálogo y avisos). Los datos llegan del container
// de servidor y los cambios van por Server Actions. El encabezado va dentro porque su botón abre el diálogo.
// Cada cambio se ve al instante en la tabla (useOptimistic) y se confirma, o se deshace, con el resultado.
export function ChargersManager({ initialChargers, loadFailed }: ChargersManagerProps) {
  const [chargers, setChargers] = useState(initialChargers);
  const [optimisticChargers, addOptimistic] = useOptimistic(chargers, applyChargerChange);
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
  const [editingCharger, setEditingCharger] = useState<Charger | null>(null);
  // Cada apertura monta el diálogo de nuevo (otra `key`) para que el formulario empiece con los datos correctos.
  const [formDialogKey, setFormDialogKey] = useState(0);
  // Altas aún sin confirmar (solo existen en el estado optimista): no se pueden editar ni eliminar todavía.
  const confirmedIds = new Set(chargers.map((c) => c.id));
  const isPending = (id: string) => !confirmedIds.has(id);

  // Resuelve `true` si el servidor confirmó el cambio. El diálogo sigue abierto (con «Guardando...») hasta entonces
  // y solo se cierra si se guardó, así que un error no hace perder lo escrito.
  function mutate<T>(
    operation: Operation,
    optimistic: ChargerChange,
    action: () => Promise<ChargerActionResult<T>>,
    confirmed: (data: T) => ChargerChange,
  ): Promise<boolean> {
    const messages = CHARGER_MESSAGES[operation];
    return new Promise((resolve) => {
      startTransition(async () => {
        addOptimistic(optimistic);
        try {
          const result = await action();
          if (!result.ok) {
            toast.error(messages.errorTitle, { description: result.error });
            return resolve(false);
          }
          startTransition(() => setChargers((prev) => applyChargerChange(prev, confirmed(result.data))));
          toast.success(messages.success.title, { description: messages.success.description });
          resolve(true);
        } catch {
          toast.error(messages.errorTitle, { description: messages.unexpected });
          resolve(false);
        }
      });
    });
  }

  const openDialog = (charger: Charger | null) => {
    setEditingCharger(charger);
    setFormDialogKey((key) => key + 1);
    setIsFormDialogOpen(true);
  };

  const handleSaveCharger = async (values: ChargerFormValues, id?: string) => {
    const saved = id
      ? await mutate(
          "update",
          { type: "update", charger: { ...values, id } },
          () => updateChargerAction({ ...values, id }),
          (charger) => ({ type: "update", charger }),
        )
      : await mutate(
          "create",
          { type: "create", charger: { ...values, id: crypto.randomUUID() } },
          () => createChargerAction(values),
          (charger) => ({ type: "create", charger }),
        );
    if (saved) {
      setIsFormDialogOpen(false);
      setEditingCharger(null);
    }
  };

  const handleDelete = (id: string) =>
    void mutate("delete", { type: "delete", id }, () => deleteChargerAction(id), () => ({ type: "delete", id }));

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Gestión de Cargadores"
        description="Administra el inventario de cargadores eléctricos"
        action={
          <Button onClick={() => openDialog(null)}>
            <PlusCircle className="mr-2 h-4 w-4" aria-hidden="true" />
            Añadir Cargador
          </Button>
        }
      />

      {loadFailed && (
        <p role="alert" className="text-sm text-destructive-text">
          {CHARGER_MESSAGES.loadFailed}
        </p>
      )}

      <ChargersTable
        chargers={optimisticChargers}
        isPending={isPending}
        onEdit={openDialog}
        onDelete={handleDelete}
      />

      <ChargerFormDialog
        key={formDialogKey}
        open={isFormDialogOpen}
        onOpenChange={setIsFormDialogOpen}
        charger={editingCharger}
        onSave={handleSaveCharger}
      />
    </div>
  );
}
