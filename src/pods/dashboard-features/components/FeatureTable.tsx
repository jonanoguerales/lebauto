"use client";

import { useState } from "react";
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
  ChevronDown,
  ChevronUp,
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
import { filterAndSortFeatures, nextSort } from "../dashboard-features.table";
import type { Feature, FeatureSort, FeatureSortField } from "../dashboard-features.vm";

interface FeaturesTableProps {
  features: Feature[];
  onEdit: (id: string, newName: string) => void;
  onDelete: (id: string) => void;
}

export function FeaturesTable({
  features,
  onEdit,
  onDelete,
}: FeaturesTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sort, setSort] = useState<FeatureSort>({ field: null, direction: "asc" });
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editFeatureId, setEditFeatureId] = useState<string | null>(null);
  const [editFeatureName, setEditFeatureName] = useState("");

  const handleSort = (field: FeatureSortField) => setSort((current) => nextSort(current, field));
  const ariaSort = (field: FeatureSortField) =>
    sort.field === field ? (sort.direction === "asc" ? "ascending" : "descending") : undefined;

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
  };

  const handleCancelEdit = () => {
    setEditFeatureId(null);
    setEditFeatureName("");
  };

  const handleSaveEdit = (featureId: string) => {
    onEdit(featureId, editFeatureName);
    setEditFeatureId(null);
    setEditFeatureName("");
  };

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <div className="relative w-full max-w-sm">
          <Search aria-hidden="true" className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Buscar características..."
            aria-label="Buscar características"
            className="pl-8 h-[2.2rem]"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead scope="col" aria-sort={ariaSort("name")}>
                {/* MWG sortable-table: botón nativo dentro del <th> y estado en aria-sort. aria-description es
                    global en ARIA 1.3, pero jsx-a11y aún no lo reconoce. */}
                {/* eslint-disable-next-line jsx-a11y/role-supports-aria-props */}
                <button
                  type="button"
                  aria-description="Ordenable"
                  onClick={() => handleSort("name")}
                  className="flex min-h-6 w-full cursor-pointer items-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  Nombre de la característica
                  {sort.field === "name" &&
                    (sort.direction === "asc" ? (
                      <ChevronUp className="ml-1 h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="ml-1 h-4 w-4" aria-hidden="true" />
                    ))}
                </button>
              </TableHead>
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
                      <Input
                        value={editFeatureName}
                        onChange={(e) => setEditFeatureName(e.target.value)}
                        autoFocus
                      />
                    ) : (
                      <Input
                        value={feature.name || ""}
                        onChange={() => {}}
                        disabled
                      />
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      {editFeatureId === feature.id ? (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleSaveEdit(feature.id)}
                            aria-label="Guardar cambios"
                          >
                            <Save className="h-4 w-4" aria-hidden="true" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={handleCancelEdit}
                            aria-label="Cancelar edición"
                          >
                            <X className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEditClick(feature)}
                            aria-label={`Editar ${feature.name}`}
                          >
                            <Edit className="h-4 w-4" aria-hidden="true" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteClick(feature.id)}
                            aria-label={`Eliminar ${feature.name}`}
                            className="text-destructive focus:text-destructive"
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
