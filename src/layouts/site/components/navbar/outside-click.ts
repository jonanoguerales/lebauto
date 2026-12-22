/**
 * Un clic cierra el menú si cae fuera del panel (en el propio <dialog>: fondo o zona de la curva) y el panel ya
 * ha terminado de entrar. Mientras entra, el segundo toque de un doble toque sobre el botón de abrir cae en el
 * fondo del dialog y no debe cerrarlo.
 */
export function isOutsideClick(target: EventTarget | null, dialog: EventTarget, entered: boolean): boolean {
  return entered && target === dialog;
}

/**
 * «Cerrar menú» cierra siempre con el teclado (`detail === 0`: Enter o Espacio no cuentan clics) y, con puntero,
 * solo cuando el panel ha terminado de entrar: así el segundo toque de un doble toque al abrir, que con movimiento
 * reducido cae sobre este botón, no cierra el menú.
 */
export function canCloseFromButton(clickDetail: number, entered: boolean): boolean {
  return entered || clickDetail === 0;
}
