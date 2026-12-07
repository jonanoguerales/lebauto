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
import { Badge } from "@/common/components/ui/badge";
import {
  Edit,
  Trash2,
  Search,
  ChevronDown,
  ChevronUp,
  UploadCloud,
} from "lucide-react";
import { formatPrice } from "@/common/helpers/format-price";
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
import Image from "next/image";
import type { ReactNode } from "react";
import { CHARGER_CATEGORY_LABELS, filterAndSortChargers, nextSort } from "../dashboard-chargers.table";
import type { Charger, ChargerSort, ChargerSortField } from "../dashboard-chargers.vm";

interface ChargersTableProps {
  chargers: Charger[];
  onEdit: (charger: Charger) => void;
  onDelete: (id: string) => void;
}

export function ChargersTable({
  chargers,
  onEdit,
  onDelete,
}: ChargersTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sort, setSort] = useState<ChargerSort>({ field: null, direction: "asc" });
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const sortedChargers = filterAndSortChargers(chargers, searchTerm, sort);
  const sortableHead = (field: ChargerSortField, label: ReactNode, className?: string) => (
    <SortableHead
      sort={sort}
      field={field}
      onSort={() => setSort((current) => nextSort(current, field))}
      className={className}
    >
      {label}
    </SortableHead>
  );

  const handleDeleteClick = (id: string) => {
    setDeleteId(id);
  };

  const confirmDelete = () => {
    if (deleteId) {
      onDelete(deleteId);
      setDeleteId(null);
    }
  };

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Buscar cargadores..."
            aria-label="Buscar cargadores"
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
              <TableHead scope="col" className="w-[80px]">Imagen</TableHead>
              {sortableHead("name", "Nombre")}
              {sortableHead("brand", "Marca")}
              {sortableHead("power_kw", "Potencia")}
              {sortableHead("category", "Categoría")}
              {sortableHead("price_eur", "Precio", "text-right")}
              <TableHead scope="col" className="w-[100px]">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedChargers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  No se encontraron cargadores.
                </TableCell>
              </TableRow>
            ) : (
              sortedChargers.map((charger) => (
                <TableRow key={charger.id}>
                  <TableCell>
                    {charger.image_url ? (
                      <Image
                        src={charger.image_url}
                        alt={charger.name}
                        width={48}
                        height={48}
                        className="rounded-md object-contain aspect-square"
                      />
                    ) : (
                      <div className="h-12 w-12 bg-muted rounded-md flex items-center justify-center text-muted-foreground">
                        <UploadCloud size={20}/>
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="font-medium">{charger.name}</TableCell>
                  <TableCell>{charger.brand || "-"}</TableCell>
                  <TableCell>{charger.power_kw} kW</TableCell>
                  <TableCell>
                    <Badge variant="outline">{CHARGER_CATEGORY_LABELS[charger.category]}</Badge>
                  </TableCell>
                  <TableCell className="text-right">{formatPrice(charger.price_eur)} €</TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-1">
                      <Button variant="ghost" size="icon" onClick={() => onEdit(charger)} aria-label={`Editar ${charger.name}`}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteClick(charger.id)}
                        className="text-destructive hover:text-destructive-foreground hover:bg-destructive"
                        aria-label={`Eliminar ${charger.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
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
              Esta acción no se puede deshacer. El cargador será eliminado
              permanentemente de la base de datos y su imagen del almacenamiento si existe.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

interface SortableHeadProps {
  sort: ChargerSort;
  field: ChargerSortField;
  onSort: () => void;
  className?: string;
  children: ReactNode;
}

// MWG sortable-table: botón nativo dentro del <th scope="col"> y estado en aria-sort (solo en la columna
// ordenada). Misma apariencia que antes: texto con la flecha en línea detrás.
function SortableHead({ sort, field, onSort, className, children }: SortableHeadProps) {
  const isSorted = sort.field === field;
  const ariaSort = isSorted ? (sort.direction === "asc" ? "ascending" : "descending") : undefined;
  return (
    <TableHead scope="col" aria-sort={ariaSort} className={className}>
      {/* aria-description es global en ARIA 1.3, pero jsx-a11y aún no lo reconoce. */}
      {/* eslint-disable-next-line jsx-a11y/role-supports-aria-props */}
      <button
        type="button"
        aria-description="Ordenable"
        onClick={onSort}
        className="min-h-6 w-full cursor-pointer rounded-sm [text-align:inherit] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {children}{" "}
        {isSorted &&
          (sort.direction === "asc" ? (
            <ChevronUp className="inline ml-1 h-4 w-4" />
          ) : (
            <ChevronDown className="inline ml-1 h-4 w-4" />
          ))}
      </button>
    </TableHead>
  );
}
