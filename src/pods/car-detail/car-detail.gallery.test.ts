import { describe, expect, it } from "vitest"
import {
  directionTowards,
  galleryKeyAction,
  gallerySrc,
  initialSlide,
  settleSlide,
  slideBy,
  slideTo,
  wrapIndex,
  type GalleryKeyEvent,
} from "./car-detail.gallery"

// T-08b / T-20d · AC-9: la galería de la ficha navega con vuelta, anima en la dirección correcta (ahora con
// CSS: capa que entra y capa que sale) y responde a las flechas del teclado.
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

describe("estado del deslizamiento (T-20d AC-9)", () => {
  it("AC-9: empieza en la imagen pedida, sin capa que salga ni animación de entrada", () => {
    expect(initialSlide()).toEqual({ index: 0, leaving: null, direction: 0 })
    expect(initialSlide(2)).toEqual({ index: 2, leaving: null, direction: 0 })
  })

  it("AC-9: «siguiente» en la última entra la primera hacia delante y sale la última", () => {
    expect(slideBy({ index: 3, leaving: null, direction: 0 }, 1, 4)).toEqual({ index: 0, leaving: 3, direction: 1 })
  })

  it("AC-9: «anterior» en la primera entra la última hacia atrás", () => {
    expect(slideBy(initialSlide(), -1, 4)).toEqual({ index: 3, leaving: 0, direction: -1 })
  })

  it("AC-9: con una sola imagen las flechas no cambian nada", () => {
    const state = initialSlide()
    expect(slideBy(state, 1, 1)).toBe(state)
  })

  it("AC-9: una miniatura anima hacia su lado y la miniatura activa no anima", () => {
    expect(slideTo(initialSlide(1), 3)).toEqual({ index: 3, leaving: 1, direction: 1 })
    expect(slideTo(initialSlide(3), 0)).toEqual({ index: 0, leaving: 3, direction: -1 })
    const state = initialSlide(2)
    expect(slideTo(state, 2)).toBe(state)
  })

  it("AC-9: al terminar de salir, la capa se retira; un aviso antiguo no borra la capa actual", () => {
    const moving = { index: 1, leaving: 0, direction: 1 } as const
    expect(settleSlide(moving, 0)).toEqual({ index: 1, leaving: null, direction: 1 })
    expect(settleSlide(moving, 3)).toBe(moving)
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

describe("galleryKeyAction (T-20d, T-22e1 AC-9)", () => {
  const image = {}
  const keyEvent = (key: string, extra: Partial<GalleryKeyEvent> = {}): GalleryKeyEvent => ({
    key, altKey: false, ctrlKey: false, metaKey: false, shiftKey: false, target: image, currentTarget: image, ...extra,
  })

  it("AC-9: las flechas navegan con varias imágenes", () => {
    expect(galleryKeyAction(keyEvent("ArrowLeft"), 4)).toBe("previous")
    expect(galleryKeyAction(keyEvent("ArrowRight"), 4)).toBe("next")
  })

  it("AC-9: con una sola imagen las flechas no navegan", () => {
    expect(galleryKeyAction(keyEvent("ArrowLeft"), 1)).toBeNull()
    expect(galleryKeyAction(keyEvent("ArrowRight"), 1)).toBeNull()
  })

  it("AC-9: Escape y otras teclas no las gestiona la galería (Escape lo cierra el <dialog>)", () => {
    expect(galleryKeyAction(keyEvent("Escape"), 4)).toBeNull()
    expect(galleryKeyAction(keyEvent("Enter"), 4)).toBeNull()
  })

  it.each(["altKey", "ctrlKey", "metaKey", "shiftKey"] as const)(
    "AC-9: con %s la flecha es un atajo del navegador y la galería no la captura",
    (modifier) => {
      expect(galleryKeyAction(keyEvent("ArrowLeft", { [modifier]: true }), 4)).toBeNull()
      expect(galleryKeyAction(keyEvent("ArrowRight", { [modifier]: true }), 4)).toBeNull()
    },
  )

  it("AC-9: con el foco en otro control (botón o miniatura) la flecha no cambia de imagen", () => {
    expect(galleryKeyAction(keyEvent("ArrowLeft", { target: {} }), 4)).toBeNull()
    expect(galleryKeyAction(keyEvent("ArrowRight", { target: {} }), 4)).toBeNull()
  })
})
