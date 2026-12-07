"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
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
  getInitialVehicleFormValues,
  getVehicleFormDefaults,
  hasElectricFields,
  toVehicleSaveData,
} from "../../dashboard-vehicles.form";
import { BasicSection } from "./BasicSection";
import { DetailsSection } from "./DetailsSection";
import { TechnicalSection } from "./TechnicalSection";
import { ElectricSection } from "./ElectricSection";
import { PricingSection } from "./PricingSection";
import { DescriptionSection } from "./DescriptionSection";

interface VehicleFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vehicle: Car | null;
  onSave: (vehicle: Car) => void;
}

export function VehicleFormDialog({
  open,
  onOpenChange,
  vehicle,
  onSave,
}: VehicleFormDialogProps) {
  const form = useForm<VehicleFormInput, unknown, VehicleFormValues>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: getInitialVehicleFormValues(),
  });

  useEffect(() => {
    form.reset(getVehicleFormDefaults(vehicle));
  }, [open, vehicle, form]);

  const onSubmit = (data: VehicleFormValues) => {
    onSave(toVehicleSaveData(data));
  };

  const showElectricFields = hasElectricFields(form.watch("fuel"));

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
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Tabs defaultValue="general" className="w-full">
              <TabsList className="grid grid-cols-4 mb-4">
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
              >
                Cancelar
              </Button>
              <Button type="submit">Guardar</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
