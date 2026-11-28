import { describe, expect, it } from "vitest"
import {
  allLoading,
  directionTowards,
  gallerySrc,
  lightboxKeyAction,
  slideVariants,
  wrapIndex,
} from "./car-detail.gallery"

// T-08b · AC-9: la galería de la ficha navega con vuelta, anima en la dirección correcta y el visor
// responde al teclado igual que antes de partir CarGallery.
describe("wrapIndex (T-08b AC-9)", () => {
  it("AC-9: «siguiente» avanza una imagen", () => {
    expect(wrapIndex(0, 1, 4)).toBe(1)
  })

  it("AC-9: «siguiente» en la última vuelve a la primera", () => {
    expect(wrapIndex(3, 1, 4)).toBe(0)
  })

  it("AC-9: «anterior» en la primera va a la última", () => {
    expect(wrapIndex(0, -1, 4)).toBe(3)
  })

  it("AC-9: con una sola imagen se queda en la misma", () => {
    expect(wrapIndex(0, 1, 1)).toBe(0)
    expect(wrapIndex(0, -1, 1)).toBe(0)
  })
})

describe("directionTowards (T-08b AC-9)", () => {
  it("AC-9: una miniatura posterior anima hacia delante", () => {
    expect(directionTowards(1, 3)).toBe(1)
  })

  it("AC-9: una miniatura anterior anima hacia atrás", () => {
    expect(directionTowards(3, 0)).toBe(-1)
  })
})

describe("allLoading (T-08b AC-9)", () => {
  it("AC-9: todas las imágenes empiezan cargando", () => {
    expect(allLoading(["a", "b", "c"])).toEqual({ 0: true, 1: true, 2: true })
  })

  it("AC-9: sin imágenes no hay estados", () => {
    expect(allLoading(undefined)).toEqual({})
    expect(allLoading([])).toEqual({})
  })
})

describe("gallerySrc (T-08b AC-9)", () => {
  it("AC-9: usa la URL de la imagen si existe", () => {
    expect(gallerySrc("https://cdn/x.webp")).toBe("https://cdn/x.webp")
  })

  it("AC-9: sin URL muestra el marcador de posición", () => {
    expect(gallerySrc(undefined)).toBe("/placeholder.svg")
    expect(gallerySrc("")).toBe("/placeholder.svg")
  })
})

describe("lightboxKeyAction (T-08b AC-9)", () => {
  it("AC-9: con el visor cerrado el teclado no hace nada", () => {
    expect(lightboxKeyAction("Escape", false, 4)).toBeNull()
    expect(lightboxKeyAction("ArrowRight", false, 4)).toBeNull()
  })

  it("AC-9: Escape cierra el visor, también con una sola imagen", () => {
    expect(lightboxKeyAction("Escape", true, 4)).toBe("close")
    expect(lightboxKeyAction("Escape", true, 1)).toBe("close")
  })

  it("AC-9: las flechas navegan con varias imágenes", () => {
    expect(lightboxKeyAction("ArrowLeft", true, 4)).toBe("previous")
    expect(lightboxKeyAction("ArrowRight", true, 4)).toBe("next")
  })

  it("AC-9: con una sola imagen las flechas no navegan", () => {
    expect(lightboxKeyAction("ArrowLeft", true, 1)).toBeNull()
    expect(lightboxKeyAction("ArrowRight", true, 1)).toBeNull()
  })

  it("AC-9: otras teclas se ignoran", () => {
    expect(lightboxKeyAction("Enter", true, 4)).toBeNull()
  })
})

describe("slideVariants (T-08b AC-9)", () => {
  it("AC-9: hacia delante la imagen entra por la derecha y la anterior sale por la izquierda", () => {
    expect(slideVariants.enter(1).x).toBe("100%")
    expect(slideVariants.exit(1).x).toBe("-100%")
  })

  it("AC-9: hacia atrás entra por la izquierda y sale por la derecha", () => {
    expect(slideVariants.enter(-1).x).toBe("-100%")
    expect(slideVariants.exit(-1).x).toBe("100%")
  })
})
