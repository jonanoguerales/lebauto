"use client";

import { useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/common/components/ui/dialog";
import { Button } from "@/common/components/ui/button";
import { Input } from "@/common/components/ui/input";
import { Label } from "@/common/components/ui/label";
import { FEATURE_NAME_MAX_LENGTH, parseFeatureName } from "../dashboard-features.schema";

interface FeatureFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Resuelve `true` si se guardó: solo entonces se cierra el diálogo. */
  onSave: (name: string) => Promise<boolean>;
}

const ERROR_ID = "feature-name-error";

// Alta de una característica. Es un <form>: Enter envía de forma nativa (sin keydown propio, seguro con IME).
// `required` y `maxLength` nativos (guía forms) con `noValidate`: los mensajes salen del esquema. El nombre se valida con el mismo esquema que la Server Action; el error aparece tras enviar, junto al campo,
// enlazado con aria-describedby, y el foco vuelve al campo para que se lea.
export function FeatureFormDialog({ open, onOpenChange, onSave }: FeatureFormDialogProps) {
  const [featureName, setFeatureName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleOpenChange = (next: boolean) => {
    if (!next) setError(null);
    onOpenChange(next);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving) return;
    const parsed = parseFeatureName(featureName);
    if (!parsed.ok) {
      setError(parsed.error);
      inputRef.current?.focus();
      return;
    }
    setIsSaving(true);
    const saved = await onSave(parsed.name);
    setIsSaving(false);
    if (!saved) return;
    setFeatureName("");
    handleOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Añadir Característica</DialogTitle>
          <DialogDescription>
            Ingresa el nombre de la nueva característica.
          </DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={handleSubmit}>
          <div className="space-y-4 mt-4">
            <Label htmlFor="feature-name">
              Nombre <span aria-hidden="true">*</span>
            </Label>
            <Input
              ref={inputRef}
              id="feature-name"
              name="name"
              required
              readOnly={isSaving}
              maxLength={FEATURE_NAME_MAX_LENGTH}
              value={featureName}
              onChange={(e) => {
                setFeatureName(e.target.value);
                setError(null);
              }}
              placeholder="Ej: Climatizador"
              aria-invalid={error !== null}
              aria-describedby={error ? ERROR_ID : undefined}
            />
            {error && (
              <p id={ERROR_ID} className="text-sm text-destructive-text">
                {error}
              </p>
            )}
          </div>
          <DialogFooter className="mt-4">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={isSaving}>
              Cancelar
            </Button>
            {/* `aria-disabled` y no `disabled`: conserva el foco para reintentar si falla. */}
            <Button type="submit" aria-disabled={isSaving}>
              {isSaving ? "Guardando..." : "Guardar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
