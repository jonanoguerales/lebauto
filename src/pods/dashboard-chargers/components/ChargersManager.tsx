"use client";

import { useState, useEffect } from "react";
import { DashboardHeader } from "@/layouts/dashboard";
import { Button } from "@/common/components/ui/button";
import { PlusCircle } from "lucide-react";
import {
  fetchChargers,
  createCharger,
  updateCharger,
  deleteCharger,
} from "../api/dashboard-chargers.api";
import { toast } from "sonner";
import type { Charger } from "../dashboard-chargers.vm";
import { ChargersTable } from "./ChargersTable";
import { ChargerFormDialog } from "./charger-form/ChargerFormDialog";

// Isla de cliente del CRUD de cargadores. El encabezado va dentro porque su botón abre el diálogo.
// TODO(T-15): la carga pasa al container de servidor y las mutaciones a Server Actions.
export function ChargersManager() {
  const [chargers, setChargers] = useState<Charger[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
  const [editingCharger, setEditingCharger] = useState<Charger | null>(null);
  // Cada apertura monta el diálogo de nuevo (otra `key`) para que el formulario empiece con los datos correctos.
  const [formDialogKey, setFormDialogKey] = useState(0);

  useEffect(() => {
    const loadChargers = async () => {
      setIsLoading(true);
      try {
        const fetchedChargers = await fetchChargers();
        setChargers(fetchedChargers);
      } catch (error) {
        console.error("Error al cargar cargadores:", error);
        toast.error("Error", { description: "No se pudieron cargar los cargadores. Inténtalo de nuevo." });
      } finally {
        setIsLoading(false);
      }
    };
    loadChargers();
  }, []);

  const handleAddNew = () => {
    setEditingCharger(null);
    setFormDialogKey((key) => key + 1);
    setIsFormDialogOpen(true);
  };

  const handleEdit = (charger: Charger) => {
    setEditingCharger(charger);
    setFormDialogKey((key) => key + 1);
    setIsFormDialogOpen(true);
  };

  const handleSaveCharger = async (
    chargerData: Omit<Charger, "id" | "created_at" | "slug">,
    id?: string
  ) => {
    try {
      if (id && editingCharger) {
        const updatedCharger = await updateCharger(id, chargerData);
        if (updatedCharger) {
          setChargers((prev) =>
            prev.map((c) => (c.id === id ? updatedCharger : c))
          );
          toast.success("Cargador actualizado", { description: "El cargador ha sido actualizado correctamente." });
        } else {
          throw new Error("No se pudo actualizar el cargador.");
        }
      } else {
        const newCharger = await createCharger({
          ...chargerData,
          features: chargerData.features ?? [],
        });
        if (newCharger) {
          setChargers((prev) => [...prev, newCharger]);
          toast.success("Cargador añadido", { description: "El cargador ha sido añadido correctamente." });
        } else {
          throw new Error("No se pudo crear el cargador.");
        }
      }
      setIsFormDialogOpen(false);
      setEditingCharger(null);
    } catch (error) {
      console.error("Error guardando cargador:", error);
      toast.error("Error al guardar", { description: (error instanceof Error && error.message) || "Ocurrió un error al guardar el cargador. Verifica los datos e inténtalo de nuevo." });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const success = await deleteCharger(id);
      if (success) {
        setChargers((prev) => prev.filter((c) => c.id !== id));
        toast.success("Cargador eliminado", { description: "El cargador ha sido eliminado correctamente." });
      } else {
        toast.error("Error", { description: "No se pudo eliminar el cargador. Inténtalo de nuevo." });
      }
    } catch (error) {
      console.error("Error eliminando cargador:", error);
      toast.error("Error", { description: "Ocurrió un error al eliminar el cargador." });
    }
  };

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Gestión de Cargadores"
        description="Administra el inventario de cargadores eléctricos"
        action={
          <Button onClick={handleAddNew}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Añadir Cargador
          </Button>
        }
      />

      {isLoading ? (
        <div className="text-center py-8">
          <p>Cargando cargadores...</p>
        </div>
      ) : (
        <ChargersTable
          chargers={chargers}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}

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
