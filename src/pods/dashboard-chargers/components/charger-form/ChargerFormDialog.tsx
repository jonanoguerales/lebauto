"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Charger } from "../../dashboard-chargers.vm";
import { chargerSchema, type ChargerFormInput, type ChargerFormValues } from "../../dashboard-chargers.schema";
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
import { uploadImage, deleteImage } from "../../api/dashboard-chargers.api";
import { toast } from "sonner";
import { getChargerFormDefaults, isStoredImage, toChargerSaveData } from "../../dashboard-chargers.form";
import { BasicSection } from "./BasicSection";
import { ImageSection } from "./ImageSection";
import { PricingSection } from "./PricingSection";
import { DescriptionSection } from "./DescriptionSection";
import { DetailsSection } from "./DetailsSection";

interface ChargerFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  charger: Charger | null;
  onSave: (data: ChargerFormValues, id?: string) => Promise<void>;
}

export function ChargerFormDialog({
  open,
  onOpenChange,
  charger,
  onSave,
}: ChargerFormDialogProps) {
  const [isProcessing, setIsProcessing] = useState(false); 
  // El padre monta el diálogo con otra `key` cada vez que lo abre, así que el formulario y la vista previa
  // se inicializan aquí con el cargador que se edita (o vacíos para uno nuevo), sin efecto de sincronización.
  const [currentImageUrlPreview, setCurrentImageUrlPreview] = useState<string | undefined>(charger?.image_url);
  const [imageFileToUpload, setImageFileToUpload] = useState<File | null>(null);

  const form = useForm<ChargerFormInput, unknown, ChargerFormValues>({
    resolver: zodResolver(chargerSchema),
    defaultValues: getChargerFormDefaults(charger),
  });

  const handleImageFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImageFileToUpload(file);
      setCurrentImageUrlPreview(URL.createObjectURL(file)); 
      form.setValue("image_url", URL.createObjectURL(file), { shouldValidate: true }); 
    }
  };

  const handleRemoveImage = async () => {
    if (currentImageUrlPreview && isStoredImage(currentImageUrlPreview, charger?.image_url)) {
      setIsProcessing(true);
      try {
        await deleteImage(currentImageUrlPreview);
        toast.success("Imagen eliminada del almacenamiento.");
      } catch {
        toast.error("Error", { description: "No se pudo eliminar la imagen del almacenamiento." });
      }
      setIsProcessing(false);
    }
    setCurrentImageUrlPreview(undefined);
    setImageFileToUpload(null);
    form.setValue("image_url", undefined, { shouldValidate: true }); 
  };


  const onSubmit = async (data: ChargerFormValues) => {
    setIsProcessing(true);
    let finalImageUrl = data.image_url; 

    if (imageFileToUpload) { 
        if (charger?.image_url && charger.image_url !== currentImageUrlPreview) {
             try {
                await deleteImage(charger.image_url);
             } catch (e) {
                console.warn("No se pudo borrar la imagen antigua de Supabase Storage: " + charger.image_url, e);
             }
        }
      const uploadedUrl = await uploadImage(imageFileToUpload, 'chargers', charger?.id || `temp-${Date.now()}`);
      if (uploadedUrl) {
        finalImageUrl = uploadedUrl;
      } else {
        toast.error("Error", { description: "No se pudo subir la nueva imagen." });
        setIsProcessing(false);
        return;
      }
    } else if (!currentImageUrlPreview && charger?.image_url) {
      finalImageUrl = undefined; 
    }


    await onSave(toChargerSaveData(data, finalImageUrl), charger?.id);
    setIsProcessing(false);
  };


  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
        if (!isOpen) {
            form.reset();
            setCurrentImageUrlPreview(undefined);
            setImageFileToUpload(null);
        }
        onOpenChange(isOpen);
    }}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{charger ? "Editar Cargador" : "Añadir Nuevo Cargador"}</DialogTitle>
          <DialogDescription>
            {charger ? "Modifica los detalles del cargador." : "Completa la información del nuevo cargador."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={(event) => form.handleSubmit(onSubmit)(event)} className="space-y-6 py-4">
            <BasicSection control={form.control} />
            <ImageSection
              control={form.control}
              currentImageUrlPreview={currentImageUrlPreview}
              isProcessing={isProcessing}
              handleImageFileChange={handleImageFileChange}
              handleRemoveImage={handleRemoveImage}
            />
            <PricingSection control={form.control} />
            <DescriptionSection control={form.control} />
            <DetailsSection control={form.control} />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => {
                  onOpenChange(false);
                  form.reset();
                  setCurrentImageUrlPreview(undefined);
                  setImageFileToUpload(null);
                }}
                disabled={isProcessing}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isProcessing || form.formState.isSubmitting}>
                {isProcessing ? "Guardando..." : charger ? "Actualizar Cargador" : "Crear Cargador"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}