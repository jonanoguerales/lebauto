"use client";

import type React from "react";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/common/components/ui/dialog";
import { Button } from "@/common/components/ui/button";
import { Label } from "@/common/components/ui/label";
import { Input } from "@/common/components/ui/input";
import { Trash2, Upload, X } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";
import { uploadCarImage } from "../api/dashboard-vehicles.upload";
import { carImageFileSchema } from "../dashboard-vehicles.schema";
import { CAR_IMAGE_TYPES } from "../dashboard-vehicles.storage";
import { toggleInSet, uploadPercent, withoutSelected } from "../dashboard-vehicles.selection";
import type { ImageManagerVehicle } from "../dashboard-vehicles.vm";

interface ImageManagerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vehicle: ImageManagerVehicle;
  /** Guarda con la Server Action; el padre cierra el diálogo solo si se guardó. */
  onSave: (images: string[]) => Promise<void>;
}

export function ImageManagerDialog({
  open,
  onOpenChange,
  vehicle,
  onSave,
}: ImageManagerDialogProps) {
  const [images, setImages] = useState<string[]>([]);
  const [selectedImages, setSelectedImages] = useState<Set<string>>(new Set());
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isSaving, setIsSaving] = useState(false);

  // Al abrir el diálogo (o cambiar de vehículo con él abierto) se cargan sus imágenes y se limpia la
  // selección; se ajusta durante el render comparando con los valores anteriores, sin efecto.
  const [prevOpen, setPrevOpen] = useState(false);
  const [prevVehicle, setPrevVehicle] = useState(vehicle);
  if (open !== prevOpen || vehicle !== prevVehicle) {
    setPrevOpen(open);
    setPrevVehicle(vehicle);
    if (open) {
      setImages(vehicle.images || []);
      setSelectedImages(new Set());
    }
  }

  const handleImageSelect = (imageUrl: string) => {
    setSelectedImages(toggleInSet(selectedImages, imageUrl));
  };

  // Solo las quita de la lista: el servidor las borra de Storage al guardar (si se cancela, se conservan).
  const handleDeleteSelected = () => {
    setImages(withoutSelected(images, selectedImages));
    setSelectedImages(new Set());
  };

  // Sube cada fichero con una URL firmada (mismos tipos y tamaño que el bucket) y la añade al final de la lista.
  // No hay vistas previas locales (`blob:`): se muestra la URL pública ya subida, así que no hay nada que revocar.
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const files = Array.from(input.files ?? []);
    if (files.length === 0) return;

    setIsUploading(true);
    setUploadProgress(0);
    const uploaded: string[] = [];
    let errorCount = 0;
    for (const [i, file] of files.entries()) {
      try {
        const valid = carImageFileSchema.safeParse({ contentType: file.type, size: file.size }).success;
        const result = valid ? await uploadCarImage(file, vehicle.id) : null;
        if (result?.ok) uploaded.push(result.data);
        else errorCount++;
      } catch {
        errorCount++;
      }
      setUploadProgress(uploadPercent(i + 1, files.length));
    }

    setImages((prev) => [...prev, ...uploaded]);
    setIsUploading(false);
    input.value = "";

    if (uploaded.length > 0) {
      toast.success(`${uploaded.length} imágenes subidas`, { description: errorCount > 0 ? `No se pudieron subir ${errorCount} imágenes.` : "Todas las imágenes se subieron correctamente." });
    } else {
      toast.error("Error al subir imágenes", { description: "No se ha podido subir ninguna imagen. Verifica los permisos en Supabase o contacta al administrador." });
    }
  };

  const handleSave = async () => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      await onSave([...images]);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Gestionar imágenes</DialogTitle>
          <DialogDescription>
            Añade, elimina o reordena las imágenes del vehículo{" "}
            {vehicle.brand || ""} {vehicle.model || ""}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="space-y-1">
              <Label htmlFor="image-upload">Añadir imágenes</Label>
              <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                <Input
                  id="image-upload"
                  type="file"
                  accept={CAR_IMAGE_TYPES.join(",")}
                  multiple
                  onChange={handleFileChange}
                  disabled={isUploading || isSaving}
                  className="max-w-sm"
                />
                {selectedImages.size > 0 && (
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={handleDeleteSelected}
                  >
                    <Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />
                    Eliminar seleccionadas ({selectedImages.size})
                  </Button>
                )}
              </div>
            </div>
          </div>

          {isUploading && (
            <div className="w-full bg-secondary rounded-full h-2.5">
              <div
                className="bg-primary h-2.5 rounded-full"
                style={{ width: `${uploadProgress}%` }}
              ></div>
              <p className="text-sm text-muted-foreground mt-1">
                Subiendo imágenes: {uploadProgress}%
              </p>
            </div>
          )}

          {images.length === 0 ? (
            <div className="text-center py-8 border-2 border-dashed rounded-lg">
              <Upload className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-2 text-sm font-semibold">No hay imágenes</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Sube imágenes para mostrar este vehículo
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {images.map((imageUrl, index) => {
                const selected = selectedImages.has(imageUrl);
                // Botón nativo con aria-pressed (antes un <div onClick>): se selecciona también con teclado y el
                // lector de pantalla anuncia si está seleccionada. Su nombre es el `alt` de la imagen.
                return (
                  <button
                    type="button"
                    key={imageUrl}
                    aria-pressed={selected}
                    onClick={() => handleImageSelect(imageUrl)}
                    className={`relative group border rounded-md overflow-hidden aspect-square focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                      selected ? "ring-2 ring-primary" : ""
                    }`}
                  >
                    <Image
                      src={imageUrl || "/placeholder.svg"}
                      alt={`Imagen ${index + 1} de ${vehicle.brand || ""} ${vehicle.model || ""}`}
                      fill
                      sizes="(min-width: 1024px) 220px, (min-width: 768px) 30vw, 45vw"
                      className="object-cover"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity flex items-center justify-center"
                    >
                      {selected ? (
                        <X className="h-8 w-8 text-white" />
                      ) : (
                        <span className="h-8 w-8 border-2 border-white rounded-md" />
                      )}
                    </span>
                    {index === 0 && (
                      <span className="absolute top-2 left-2 bg-primary text-primary-foreground text-xs px-2 py-1 rounded">
                        Principal
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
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
          {/* `aria-disabled` y no `disabled`: conserva el foco para reintentar si falla. */}
          <Button type="button" onClick={handleSave} disabled={isUploading} aria-disabled={isSaving}>
            {isSaving ? "Guardando..." : "Guardar cambios"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
