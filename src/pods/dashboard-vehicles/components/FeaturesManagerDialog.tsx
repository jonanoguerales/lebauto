"use client";

import { useState } from "react";
import { flushSync } from "react-dom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/common/components/ui/dialog";
import { Button } from "@/common/components/ui/button";
import { Input } from "@/common/components/ui/input";
import { Label } from "@/common/components/ui/label";
import { Checkbox } from "@/common/components/ui/checkbox";
import { PlusCircle, Search } from "lucide-react";
import { toast } from "sonner";
import { FEATURE_NAME_MAX_LENGTH, parseFeatureName } from "@/core/features/feature-name";
import { createCarFeatureAction } from "../api/dashboard-vehicles.features.actions";
import { VEHICLE_MESSAGES } from "../dashboard-vehicles.messages";
import { filterFeaturesByName, toggleInList } from "../dashboard-vehicles.selection";
import type { Car, Feature } from "../dashboard-vehicles.vm";

interface FeaturesManagerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vehicle: Car;
  /** Todas las características, cargadas en el servidor por el container (sin pedirlas al abrir). */
  features: Feature[];
  loadFailed: boolean;
  onFeatureCreated: (feature: Feature) => void;
  /** Guarda con la Server Action; el padre cierra el diálogo solo si se guardó. */
  onSave: (featureIds: string[]) => Promise<void>;
}

const NAME_ERROR_ID = "new-feature-name-error";

// El padre lo monta con otra `key` cada vez que lo abre: la selección empieza con las características del coche.
export function FeaturesManagerDialog({
  open,
  onOpenChange,
  vehicle,
  features,
  loadFailed,
  onFeatureCreated,
  onSave,
}: FeaturesManagerDialogProps) {
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>(vehicle.features ?? []);
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddingFeature, setIsAddingFeature] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const filteredFeatures = filterFeaturesByName(features, searchTerm);

  const handleFeatureToggle = (featureId: string) => {
    setSelectedFeatures((prev) => toggleInList(prev, featureId));
  };

  // Formulario propio (funciona con Enter): el error del nombre sale junto al campo y el foco vuelve a él.
  const handleAddNewFeature = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const input = form.elements.namedItem("name") as HTMLInputElement;
    const parsed = parseFeatureName(input.value);
    if (!parsed.ok) {
      // El error se pinta antes de mover el foco (flushSync): al llegar al campo, aria-describedby ya apunta al
      // mensaje y el lector lo lee. Guía accessible-error-announcement: tras un envío fallido se mueve el foco al
      // campo en lugar de hacer del mensaje una región viva.
      flushSync(() => setNameError(parsed.error));
      input.focus();
      return;
    }
    const messages = VEHICLE_MESSAGES.featureCreate;
    setNameError(null);
    setIsCreating(true);
    try {
      const result = await createCarFeatureAction({ name: parsed.name });
      if (!result.ok) {
        toast.error(messages.errorTitle, { description: result.error });
        return;
      }
      onFeatureCreated(result.data);
      setSelectedFeatures((prev) => [...prev, result.data.id]);
      form.reset();
      setIsAddingFeature(false);
      toast.success(messages.success.title, { description: messages.success.description });
    } catch {
      toast.error(messages.errorTitle, { description: messages.unexpected });
    } finally {
      setIsCreating(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave(selectedFeatures);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Gestionar características</DialogTitle>
          <DialogDescription>
            Selecciona las características del vehículo {vehicle.brand}{" "}
            {vehicle.model}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Buscar características..."
                aria-label="Buscar características"
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button type="button" onClick={() => setIsAddingFeature(true)} variant="outline">
              <PlusCircle className="mr-2 h-4 w-4" aria-hidden="true" />
              Nueva característica
            </Button>
          </div>

          {isAddingFeature && (
            <form noValidate onSubmit={handleAddNewFeature} className="border p-4 rounded-md space-y-4">
              <h3 className="font-medium">Añadir nueva característica</h3>
              <div className="space-y-2">
                <Label htmlFor="new-feature-name">Nombre</Label>
                <Input
                  id="new-feature-name"
                  name="name"
                  required
                  maxLength={FEATURE_NAME_MAX_LENGTH}
                  autoComplete="off"
                  placeholder="Ej: Climatizador bizona"
                  aria-invalid={nameError !== null}
                  aria-describedby={nameError ? NAME_ERROR_ID : undefined}
                  onInput={() => setNameError(null)}
                />
                {nameError && (
                  <p id={NAME_ERROR_ID} className="text-sm text-destructive">
                    {nameError}
                  </p>
                )}
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsAddingFeature(false)} disabled={isCreating}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={isCreating}>
                  {isCreating ? "Añadiendo..." : "Añadir"}
                </Button>
              </div>
            </form>
          )}

          {loadFailed && (
            <p role="alert" className="text-sm text-destructive">
              {VEHICLE_MESSAGES.featuresLoadFailed}
            </p>
          )}

          {filteredFeatures.length === 0 ? (
            <div className="text-center py-8 border-2 border-dashed rounded-lg">
              <h3 className="mt-2 text-sm font-semibold">
                No se encontraron características
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Intenta con otra búsqueda o añade una nueva característica
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <fieldset className="space-y-2">
                <legend className="font-medium text-lg">Características</legend>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                  {filteredFeatures.map((feature) => (
                    <div
                      key={feature.id}
                      className="flex items-center space-x-2"
                    >
                      <Checkbox
                        id={`feature-${feature.id}`}
                        checked={selectedFeatures.includes(feature.id)}
                        onCheckedChange={() => handleFeatureToggle(feature.id)}
                      />
                      <label
                        htmlFor={`feature-${feature.id}`}
                        className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {feature.name}
                      </label>
                    </div>
                  ))}
                </div>
              </fieldset>
            </div>
          )}

          <div className="mt-4 p-4 bg-muted rounded-md">
            <h3 className="font-medium mb-2">
              Características seleccionadas: {selectedFeatures.length}
            </h3>
            <div className="flex flex-wrap gap-2">
              {selectedFeatures.map((featureId) => {
                const feature = features.find((f) => f.id === featureId);
                return feature ? (
                  <div
                    key={featureId}
                    className="bg-primary/10 text-primary px-2 py-1 rounded-md text-sm"
                  >
                    {feature.name}
                  </div>
                ) : null;
              })}
              {selectedFeatures.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No hay características seleccionadas
                </p>
              )}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSaving}
          >
            Cancelar
          </Button>
          <Button type="button" onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Guardando..." : "Guardar cambios"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
