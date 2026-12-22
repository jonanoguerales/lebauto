/**
 * Un clic cierra el menú si cae fuera del panel (en el propio <dialog>: fondo o zona de la curva) y el panel ya
 * ha terminado de entrar. Mientras entra, el segundo toque de un doble toque sobre el botón de abrir cae en el
 * fondo del dialog y no debe cerrarlo.
 */
export function isOutsideClick(target: EventTarget | null, dialog: EventTarget, entered: boolean): boolean {
  return entered && target === dialog;
}
