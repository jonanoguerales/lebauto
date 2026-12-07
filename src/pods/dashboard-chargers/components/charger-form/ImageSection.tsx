import type { ChangeEvent } from "react";
import Image from "next/image";
import { Trash2 } from "lucide-react";
import {
  FormControl,
  FormDescription,
  FormField,
  FormLabel,
  FormMessage,
} from "@/common/components/ui/form";
import { Button } from "@/common/components/ui/button";
import { Input } from "@/common/components/ui/input";
import type { ChargerFormSectionProps } from "./charger-form.types";

// Las props se llaman como el estado y los manejadores del diálogo para que el JSX movido no cambie.
interface ImageSectionProps extends ChargerFormSectionProps {
  currentImageUrlPreview: string | undefined;
  isProcessing: boolean;
  handleImageFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  handleRemoveImage: () => void;
}

// Imagen principal: vista previa con botón de quitar y selector de fichero. El estado vive en el diálogo.
export function ImageSection({
  control,
  currentImageUrlPreview,
  isProcessing,
  handleImageFileChange,
  handleRemoveImage,
}: ImageSectionProps) {
  return (
      <div className="space-y-2">
          <FormLabel>Imagen Principal</FormLabel>
          {currentImageUrlPreview && (
              <div className="relative group w-48 h-48 border rounded-md overflow-hidden">
                  <Image src={currentImageUrlPreview} alt="Vista previa" fill className="object-contain p-2"/>
                  <Button 
                      type="button" 
                      variant="destructive" 
                      size="icon" 
                      className="absolute top-1 right-1 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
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
                  accept="image/*" 
                  onChange={handleImageFileChange} 
                  disabled={isProcessing}
                  className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
              />
          </FormControl>
          <FormDescription>Sube la imagen principal del cargador (max 2MB).</FormDescription>
          <FormField control={control} name="image_url" render={() => <FormMessage />} />
      </div>
  );
}
