import { describe, expect, it } from "vitest"
import { formatCurrency, formatEuros, formatPrice } from "./format-price"

// Intl usa espacio duro (U+00A0) entre la cifra y el símbolo del euro.
const NBSP = " "

// T-01c · AC-4: la calculadora formatea euros y km con locale es-ES fijo (mismo texto en servidor y cliente).
describe("formatCurrency (T-01c AC-4)", () => {
  it("AC-4: formatea en euros sin decimales con separador de miles es-ES", () => {
    expect(formatCurrency(12600)).toBe(`12.600${NBSP}€`)
    expect(formatCurrency(1234567)).toBe(`1.234.567${NBSP}€`)
  })

  it("AC-4: redondea al euro", () => {
    expect(formatCurrency(1124.6)).toBe(`1125${NBSP}€`)
    expect(formatCurrency(0)).toBe(`0${NBSP}€`)
  })
})

describe("formatPrice (T-01c AC-4)", () => {
  it("AC-4: formatea kilómetros con separador de miles es-ES", () => {
    expect(formatPrice(15000)).toBe("15.000")
    expect(formatPrice(50000)).toBe("50.000")
  })
})

// T-22f3 · AC-1, AC-6, AC-9, AC-13: el «€» nunca salta solo de línea; con cuatro cifras no lleva punto (norma es-ES).
describe("formatEuros (AC-1, AC-6, AC-9, AC-13)", () => {
  it("une la cifra y el símbolo con un espacio de no separación", () => {
    expect(formatEuros(30900)).toBe("30.900\u00a0€")
    expect(formatEuros(1250)).toBe("1250\u00a0€")
  })
})
