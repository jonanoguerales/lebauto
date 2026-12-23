export function formatPrice(price: number) {
  return new Intl.NumberFormat("es-ES").format(price)
}

/** Precio con su símbolo: «31.900 €». El espacio es de no separación, para que el «€» no salte solo de línea. */
export function formatEuros(amount: number): string {
  return `${formatPrice(amount)}\u00a0€`
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}
