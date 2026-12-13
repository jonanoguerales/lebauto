/** «1 vehículo», «3 vehículos». */
export function vehiclesLabel(count: number): string {
  return `${count} ${count === 1 ? "vehículo" : "vehículos"}`;
}
