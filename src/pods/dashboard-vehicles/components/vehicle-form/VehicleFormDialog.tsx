"use client";

import { useState } from "react";
import { flushSync } from "react-dom";
import { useForm, useWatch, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/common/components/ui/dialog";
import { Form } from "@/common/components/ui/form";
import { Button } from "@/common/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/common/components/ui/tabs";
import type { Car } from "../../dashboard-vehicles.vm";
import { vehicleSchema, type VehicleFormInput, type VehicleFormValues } from "../../dashboard-vehicles.schema";
import {
  firstInvalidField,
  getVehicleFormDefaults,
  hasElectricFields,
  type VehicleFormTab,
} from "../../dashboard-vehicles.form";
import { BasicSection } from "./BasicSection";
import { DetailsSection } from "./DetailsSection";
import { TechnicalSection } from "./TechnicalSection";
import { ElectricSection } from "./ElectricSection";
import { PricingSection } from "./PricingSection";
import { SpecsSection } from "./SpecsSection";
import { DescriptionSection } from "./DescriptionSection";

interface VehicleFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vehicle: Car | null;
  /** Guarda con la Server Action; el padre cierra el diálogo solo si se guardó. */
  onSave: (values: VehicleFormValues) => Promise<void>;
}

export function VehicleFormDialog({
  open,
  onOpenChange,
  vehicle,
  onSave,
}: VehicleFormDialogProps) {
  // El padre monta el diálogo con otra `key` cada vez que lo abre: el formulario empieza aquí con el coche que se
  // edita (o vacío para uno nuevo), sin efecto de sincronización.
  const form = useForm<VehicleFormInput, unknown, VehicleFormValues>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: getVehicleFormDefaults(vehicle),
    // El foco del primer error lo lleva onInvalid, que antes abre su pestaña (RHF solo ve los campos montados).
    shouldFocusError: false,
  });
  const [tab, setTab] = useState<VehicleFormTab>("general");
  const showElectricFields = hasElectricFields(useWatch({ control: form.control, name: "fuel" }));
  const isSaving = form.formState.isSubmitting;

  // Con noValidate el navegador no enfoca el primer campo no válido: lo hace esto. Las pestañas que no se ven no
  // están montadas, así que primero se abre la del primer error (flushSync: su campo queda montado y registrado) y
  // después se enfoca; al recibir el foco, el lector de pantalla lee su error (aria-describedby).
  const onInvalid = (errors: FieldErrors<VehicleFormInput>) => {
    const first = firstInvalidField(Object.keys(errors));
    if (!first) return;
    flushSync(() => setTab(first.tab));
    form.setFocus(first.field);
  };

  // Mientras se guarda, un segundo envío (clic o Enter) se descarta: el botón no se desactiva de verdad.
  const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    if (isSaving) return event.preventDefault();
    void form.handleSubmit(onSave, onInvalid)(event);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {vehicle ? "Editar Vehículo" : "Añadir Vehículo"}
          </DialogTitle>
          <DialogDescription>
            {vehicle
              ? "Modifica los detalles del vehículo y guarda los cambios."
              : "Completa los detalles del nuevo vehículo para añadirlo al inventario."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form noValidate onSubmit={handleFormSubmit} className="space-y-6">
            <Tabs value={tab} onValueChange={(value) => setTab(value as VehicleFormTab)} className="w-full">
              <TabsList className="grid grid-cols-2 mb-4 sm:grid-cols-4">
                <TabsTrigger value="general">General</TabsTrigger>
                <TabsTrigger value="technical">Técnico</TabsTrigger>
                <TabsTrigger value="pricing">Precios</TabsTrigger>
                <TabsTrigger value="description">Descripción</TabsTrigger>
              </TabsList>

              {/* Pestaña de información general */}
              <TabsContent value="general" className="space-y-4">
                <BasicSection control={form.control} />

                <DetailsSection control={form.control} />
              </TabsContent>

              {/* Pestaña de información técnica */}
              <TabsContent value="technical" className="space-y-4">
                <TechnicalSection control={form.control} />

                {showElectricFields && <ElectricSection control={form.control} />}

                <SpecsSection control={form.control} />
              </TabsContent>

              {/* Pestaña de precios */}
              <TabsContent value="pricing" className="space-y-4">
                <PricingSection control={form.control} />
              </TabsContent>

              {/* Pestaña de descripción */}
              <TabsContent value="description" className="space-y-4">
                <DescriptionSection control={form.control} />
              </TabsContent>
            </Tabs>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSaving}
              >
                Cancelar
              </Button>
              {/* `aria-disabled` y no `disabled`: conserva el foco para reintentar si falla. */}
              <Button type="submit" aria-disabled={isSaving}>
                {isSaving ? "Guardando..." : "Guardar"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
