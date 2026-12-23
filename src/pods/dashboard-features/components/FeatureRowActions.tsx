import { useLayoutEffect, useRef, type MouseEvent, type Ref } from "react";
import { Edit, Save, Trash2, X } from "lucide-react";
import { Button } from "@/common/components/ui/button";
import { isAccidentalClick } from "../dashboard-features.table";

interface FeatureRowActionsProps {
  name: string;
  /** Formulario de la otra celda que envía «Guardar». */
  formId: string;
  isEditing: boolean;
  isSaving: boolean;
  disabled: boolean;
  editButtonRef: Ref<HTMLButtonElement>;
  onEdit: () => void;
  onCancel: () => void;
  onDelete: () => void;
}

// Botones de una fila: lápiz y papelera o, al editar, «Guardar» y «Cancelar» en el mismo sitio. Cada uno lleva su `key`:
// sin ella React reutiliza el del lápiz para «Guardar» y el mismo clic que abre la edición envía el formulario.
export function FeatureRowActions({
  name, formId, isEditing, isSaving, disabled, editButtonRef, onEdit, onCancel, onDelete,
}: FeatureRowActionsProps) {
  // Momento del último cambio de botones; al montar la fila no hay ninguno, y su primer clic vale.
  const swapRef = useRef({ isEditing, at: -Infinity });
  useLayoutEffect(() => {
    if (swapRef.current.isEditing !== isEditing) swapRef.current = { isEditing, at: performance.now() };
  }, [isEditing]);

  const ignoreAccidentalClick = (event: MouseEvent) => {
    if (!isAccidentalClick(event, swapRef.current.at)) return;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    // También `mousedown`: si no, el clic que se ignora se llevaría el foco del campo al botón.
    <div
      className="flex items-center space-x-2"
      onMouseDownCapture={ignoreAccidentalClick}
      onClickCapture={ignoreAccidentalClick}
    >
      {isEditing ? (
        <>
          {/* Mientras se guarda, el envío repetido lo descarta el formulario; `aria-disabled` conserva el foco. */}
          <Button key="save" type="submit" form={formId} variant="ghost" size="icon" aria-disabled={isSaving} aria-label="Guardar cambios">
            <Save className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button key="cancel" type="button" variant="ghost" size="icon" onClick={onCancel} disabled={isSaving} aria-label="Cancelar edición">
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </>
      ) : (
        <>
          <Button
            key="edit"
            ref={editButtonRef}
            type="button"
            variant="ghost"
            size="icon"
            onClick={onEdit}
            disabled={disabled || isSaving}
            aria-label={`Editar ${name}`}
          >
            <Edit className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            key="delete"
            type="button"
            variant="ghost"
            size="icon"
            onClick={onDelete}
            disabled={disabled}
            aria-label={`Eliminar ${name}`}
            className="text-destructive-text focus:text-destructive-text"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </Button>
        </>
      )}
    </div>
  );
}
