"use client";

import { useState, type ReactNode } from "react";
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
  Image as ImageIcon,
  ListChecks,
} from "lucide-react";
import { formatCurrency } from "@/common/helpers/format-price";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/common/components/ui/dropdown-menu";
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
import { cn } from "@/common/helpers/cn";
import { nextSort } from "@/common/helpers/sort";
import { conditionBadgeVariant, filterAndSortVehicles } from "../dashboard-vehicles.table";
import type { Car, VehicleSort, VehicleSortField } from "../dashboard-vehicles.vm";

interface VehiclesTableProps {
  vehicles: Car[];
  /** Altas aún sin confirmar por el servidor: no se pueden editar, gestionar ni eliminar todavía. */
  isPending: (id: string) => boolean;
  onEdit: (vehicle: Car) => void;
  onDelete: (id: string) => void;
  onManageImages: (vehicle: Car) => void;
  onManageFeatures: (vehicle: Car) => void;
}

export function VehiclesTable({
  vehicles,
  isPending,
  onEdit,
  onDelete,
  onManageImages,
  onManageFeatures,
}: VehiclesTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sort, setSort] = useState<VehicleSort>({ field: null, direction: "asc" });
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const sortedVehicles = filterAndSortVehicles(vehicles, searchTerm, sort);
  // Las cabeceras de esta tabla siempre fueron `flex items-center` (el precio, alineado a la derecha).
  const sortableHead = (field: VehicleSortField, label: ReactNode, className?: string, justify?: string) => (
    <SortableHead
      sort={sort}
      field={field}
      onSort={(f) => setSort((current) => nextSort(current, f))}
      className={className}
      buttonClassName={cn("flex items-center", justify)}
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
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Buscar vehículos..."
            aria-label="Buscar vehículos"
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
              {sortableHead("brand", "Marca")}
              {sortableHead("model", "Modelo")}
              {sortableHead("year", "Año")}
              {sortableHead("price", "Precio", "text-right", "justify-end")}
              {sortableHead("condition", "Estado")}
              <TableHead scope="col" className="w-[120px]">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedVehicles.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  No se encontraron vehículos.
                </TableCell>
              </TableRow>
            ) : (
              sortedVehicles.map((vehicle) => (
                <TableRow key={vehicle.id}>
                  <TableCell className="font-medium">
                    {vehicle.brand || ""}
                  </TableCell>
                  <TableCell>
                    {vehicle.model || ""} {vehicle.variant || ""}
                  </TableCell>
                  <TableCell>{vehicle.year || ""}</TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(vehicle.price || 0)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={conditionBadgeVariant(vehicle.condition)}>
                      {vehicle.condition || "Desconocido"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          disabled={isPending(vehicle.id)}
                          aria-label={`Acciones de ${vehicle.brand || ""} ${vehicle.model || ""}`.trim()}
                        >
                          <ChevronDown className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onEdit(vehicle)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => onManageImages(vehicle)}
                        >
                          <ImageIcon className="mr-2 h-4 w-4" />
                          Gestionar imágenes
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => onManageFeatures(vehicle)}
                        >
                          <ListChecks className="mr-2 h-4 w-4" />
                          Gestionar características
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDeleteClick(vehicle.id)}
                          className="text-destructive-text focus:text-destructive-text"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Eliminar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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
              Esta acción no se puede deshacer. El vehículo será eliminado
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
