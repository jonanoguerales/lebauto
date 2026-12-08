import type { ChangeEvent } from "react";
import Image from "next/image";
import { Trash2 } from "lucide-react";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/common/components/ui/form";
import { Button } from "@/common/components/ui/button";
import { Input } from "@/common/components/ui/input";
import { CHARGER_IMAGE_TYPES } from "../../dashboard-chargers.storage";
import type { ChargerFormSectionProps } from "./charger-form.types";

// Las props se llaman como el estado y los manejadores del diálogo para que el JSX movido no cambie.
interface ImageSectionProps extends ChargerFormSectionProps {
  currentImageUrlPreview: string | undefined;
  isProcessing: boolean;
  handleImageFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  handleRemoveImage: () => void;
}

// Imagen principal: vista previa con botón de quitar y selector de fichero. El estado vive en el diálogo.
// «Eliminar imagen» aparece al pasar el ratón, con el foco del teclado y siempre en pantallas sin hover (táctiles),
// con 44 px de objetivo (guía natural-interactions de Modern Web Guidance, D-23).
// Todo va dentro del FormField de `image_url` para que la etiqueta, la ayuda y el error (tipo o tamaño no
// válidos) queden asociados al selector con `for`, `aria-describedby` y `aria-invalid`.
export function ImageSection({
  control,
  currentImageUrlPreview,
  isProcessing,
  handleImageFileChange,
  handleRemoveImage,
}: ImageSectionProps) {
  return (
    <FormField
      control={control}
      name="image_url"
      render={() => (
        <FormItem>
          <FormLabel>Imagen Principal</FormLabel>
          {currentImageUrlPreview && (
              <div className="relative group w-48 h-48 border rounded-md overflow-hidden">
                  <Image src={currentImageUrlPreview} alt="Vista previa" fill sizes="12rem" className="object-contain p-2"/>
                  <Button 
                      type="button" 
                      variant="destructive" 
                      size="icon" 
                      className="absolute top-1 right-1 size-11 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100 motion-safe:transition-opacity"
                      onClick={handleRemoveImage}
                      aria-label="Eliminar imagen"
                      disabled={isProcessing}
                  >
                      <Trash2 className="h-4 w-4"/>
                  </Button>
              </div>
          )}
          <FormControl>
              <Input 
                  type="file" 
                  name="image"
                  accept={CHARGER_IMAGE_TYPES.join(",")}
                  onChange={handleImageFileChange} 
                  disabled={isProcessing}
                  className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
              />
          </FormControl>
          <FormDescription>Sube la imagen principal del cargador (JPG, PNG, WebP o AVIF; máx. 5 MB).</FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
