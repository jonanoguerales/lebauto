"use client";

import { useEffect, useRef, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/common/components/ui/table";
import { Button } from "@/common/components/ui/button";
import { Input } from "@/common/components/ui/input";
import {
  Edit,
  Trash2,
  Search,
  Save,
  X,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/common/components/ui/alert-dialog";
import { SortableHead } from "@/common/components/SortableHead";
import { nextSort } from "@/common/helpers/sort";
import { FEATURE_NAME_MAX_LENGTH, parseFeatureName } from "../dashboard-features.schema";
import { filterAndSortFeatures } from "../dashboard-features.table";
import type { Feature, FeatureSort, FeatureSortField } from "../dashboard-features.vm";

const EDIT_FORM_ID = "edit-feature-form";
const EDIT_ERROR_ID = "edit-feature-error";

interface FeaturesTableProps {
  features: Feature[];
  /** Alta optimista aún sin confirmar por el servidor. */
  isPending: (id: string) => boolean;
  onEdit: (id: string, newName: string) => void;
  onDelete: (id: string) => void;
}

export function FeaturesTable({
  features,
  isPending,
  onEdit,
  onDelete,
}: FeaturesTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sort, setSort] = useState<FeatureSort>({ field: null, direction: "asc" });
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editFeatureId, setEditFeatureId] = useState<string | null>(null);
  const [editFeatureName, setEditFeatureName] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const editInputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const editButtonsRef = useRef(new Map<string, HTMLButtonElement>());
  const returnFocusIdRef = useRef<string | null>(null);

  const handleSort = (field: FeatureSortField) => setSort((current) => nextSort(current, field));

  const sortedFeatures = filterAndSortFeatures(features, searchTerm, sort);

  const handleDeleteClick = (id: string) => {
    setDeleteId(id);
  };

  const confirmDelete = () => {
    if (deleteId) {
      onDelete(deleteId);
      setDeleteId(null);
    }
  };

  const handleEditClick = (feature: Feature) => {
    setEditFeatureId(feature.id);
    setEditFeatureName(feature.name);
    setEditError(null);
  };

  const closeEdit = (featureId: string) => {
    returnFocusIdRef.current = featureId;
    setEditFeatureId(null);
    setEditFeatureName("");
    setEditError(null);
  };

  // Al cerrar la edición el foco vuelve al lápiz de esa fila, que no está en la página hasta que se pinta; por eso es un
  // efecto (con flushSync en el envío, React se queda sin el formulario). Si la fila ya no sale en la búsqueda, al buscador.
  useEffect(() => {
    const featureId = returnFocusIdRef.current;
    if (editFeatureId !== null || featureId === null) return;
    returnFocusIdRef.current = null;
    (editButtonsRef.current.get(featureId) ?? searchInputRef.current)?.focus();
  }, [editFeatureId]);

  // Misma validación que la Server Action; si falla, el error queda junto al campo y el foco vuelve a él.
  const handleSaveEdit = (event: React.FormEvent<HTMLFormElement>, featureId: string) => {
    event.preventDefault();
    const parsed = parseFeatureName(editFeatureName);
    if (!parsed.ok) {
      setEditError(parsed.error);
      editInputRef.current?.focus();
      return;
    }
    onEdit(featureId, parsed.name);
    closeEdit(featureId);
  };

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <div className="relative w-full max-w-sm">
          <Search aria-hidden="true" className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            ref={searchInputRef}
            type="search"
            placeholder="Buscar características..."
            aria-label="Buscar características"
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <SortableHead sort={sort} field="name" onSort={handleSort} buttonClassName="flex items-center">
                Nombre de la característica
              </SortableHead>
              <TableHead scope="col" className="w-[120px]">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedFeatures.length === 0 ? (
              <TableRow>
                <TableCell colSpan={2} className="h-24 text-center">
                  No se encontraron características.
                </TableCell>
              </TableRow>
            ) : (
              sortedFeatures.map((feature) => (
                <TableRow key={feature.id}>
                  <TableCell className="font-medium">
                    {editFeatureId === feature.id ? (
                      // Enter envía de forma nativa; el botón Guardar de la otra celda se asocia con `form`.
                      <form id={EDIT_FORM_ID} noValidate onSubmit={(e) => handleSaveEdit(e, feature.id)}>
                        <Input
                          ref={editInputRef}
                          name="name"
                          required
                          maxLength={FEATURE_NAME_MAX_LENGTH}
                          value={editFeatureName}
                          onChange={(e) => {
                            setEditFeatureName(e.target.value);
                            setEditError(null);
                          }}
                          aria-label="Nombre de la característica"
                          aria-invalid={editError !== null}
                          aria-describedby={editError ? EDIT_ERROR_ID : undefined}
                          autoFocus
                        />
                        {editError && (
                          <p id={EDIT_ERROR_ID} className="mt-1 text-sm text-destructive-text">
                            {editError}
                          </p>
                        )}
                      </form>
                    ) : (
                      <Input
                        value={feature.name || ""}
                        onChange={() => {}}
                        disabled
                      />
                    )}
                  </TableCell>
                  <TableCell>
                    {/* Cada botón lleva su `key`: sin ella React reutiliza el del lápiz para «Guardar» y el mismo clic
                        que abre la edición envía el formulario. */}
                    <div className="flex items-center space-x-2">
                      {editFeatureId === feature.id ? (
                        <>
                          <Button
                            key="save"
                            type="submit"
                            form={EDIT_FORM_ID}
                            variant="ghost"
                            size="icon"
                            aria-label="Guardar cambios"
                          >
                            <Save className="h-4 w-4" aria-hidden="true" />
                          </Button>
                          <Button
                            key="cancel"
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => closeEdit(feature.id)}
                            aria-label="Cancelar edición"
                          >
                            <X className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            key="edit"
                            ref={(button) => {
                              if (button) editButtonsRef.current.set(feature.id, button);
                              return () => {
                                editButtonsRef.current.delete(feature.id);
                              };
                            }}
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEditClick(feature)}
                            disabled={isPending(feature.id)}
                            aria-label={`Editar ${feature.name}`}
                          >
                            <Edit className="h-4 w-4" aria-hidden="true" />
                          </Button>
                          <Button
                            key="delete"
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteClick(feature.id)}
                            disabled={isPending(feature.id)}
                            aria-label={`Eliminar ${feature.name}`}
                            className="text-destructive-text focus:text-destructive-text"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. La característica será eliminada
              permanentemente de la base de datos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
