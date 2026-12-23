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
import { uploadChargerImage } from "../../api/dashboard-chargers.upload";
import { toast } from "sonner";
import { CHARGER_MESSAGES } from "../../dashboard-chargers.messages";
import { chargerImageFileSchema } from "../../dashboard-chargers.schema";
import { getChargerFormDefaults, toChargerSaveData } from "../../dashboard-chargers.form";
import { BasicSection } from "./BasicSection";
import { ImageSection } from "./ImageSection";
import { PricingSection } from "./PricingSection";
import { DescriptionSection } from "./DescriptionSection";
import { DetailsSection } from "./DetailsSection";

interface ChargerFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  charger: Charger | null;
  /** Guarda con la Server Action; el padre cierra el diálogo solo si se guardó. */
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

  const isSaving = isProcessing || form.formState.isSubmitting;

  const handleImageFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    // Mismo tipo y tamaño que admite el bucket; el error sale junto al campo y el fichero no se usa.
    const check = chargerImageFileSchema.safeParse({ contentType: file.type, size: file.size });
    if (!check.success) {
      event.target.value = "";
      form.setError("image_url", { message: check.error.issues[0].message });
      return;
    }
    // La vista previa local (`blob:`) solo vive aquí: el esquema no la admite y al guardar se sustituye por la URL
    // pública de la subida.
    setImageFileToUpload(file);
    setCurrentImageUrlPreview(URL.createObjectURL(file));
    form.clearErrors("image_url");
  };

  // Solo quita la imagen del formulario: la de Storage la borra el servidor al guardar (si se cancela, se conserva).
  const handleRemoveImage = () => {
    setCurrentImageUrlPreview(undefined);
    setImageFileToUpload(null);
    form.setValue("image_url", undefined, { shouldValidate: true });
  };

  // Primero sube la imagen nueva (si la hay) con la URL firmada y después guarda. La imagen anterior la borra la
  // Server Action al guardar, no el navegador.
  const onSubmit = async (data: ChargerFormValues) => {
    setIsProcessing(true);
    try {
      let finalImageUrl = currentImageUrlPreview ? data.image_url : undefined;
      if (imageFileToUpload) {
        const uploaded = await uploadChargerImage(imageFileToUpload, charger?.id);
        if (!uploaded.ok) {
          toast.error("Error", { description: uploaded.error });
          return;
        }
        finalImageUrl = uploaded.data;
      }
      await onSave(toChargerSaveData(data, finalImageUrl), charger?.id);
    } catch {
      toast.error("Error", { description: CHARGER_MESSAGES.upload.failed });
    } finally {
      setIsProcessing(false);
    }
  };

  // Mientras se guarda, un segundo envío (clic o Enter) se descarta: el botón no se desactiva de verdad.
  const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    if (isSaving) return event.preventDefault();
    void form.handleSubmit(onSubmit)(event);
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
          <form noValidate onSubmit={handleFormSubmit} className="space-y-6 py-4">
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
              {/* `aria-disabled` y no `disabled`: conserva el foco para reintentar si falla. */}
              <Button type="submit" aria-disabled={isSaving}>
                {isProcessing ? "Guardando..." : charger ? "Actualizar Cargador" : "Crear Cargador"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}