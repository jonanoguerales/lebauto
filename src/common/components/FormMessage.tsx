export type Message =
  | { success: string }
  | { error: string }
  | { message: string };

// Mensaje de resultado de un formulario. El error usa `text-destructive-text` (6.4:1 en claro, 6.9:1 en oscuro
// sobre --background, D-24); el texto lo dice todo, el color y la barra solo lo refuerzan.
export function FormMessage({ message }: { message: Message }) {
  return (
    <div className="flex flex-col gap-2 w-full max-w-md text-sm">
      {"success" in message && (
        <div className="text-foreground border-l-2 border-foreground px-4">
          {message.success}
        </div>
      )}
      {"error" in message && (
        <div className="text-destructive-text border-l-2 border-destructive-text px-4">
          {message.error}
        </div>
      )}
      {"message" in message && (
        <div className="text-foreground border-l-2 px-4">{message.message}</div>
      )}
    </div>
  );
}
