import { ArrowLeft, Send, Square } from "lucide-react";
import { Button } from "@/common/components/ui/button";
import { CardFooter } from "@/common/components/ui/card";
import { Input } from "@/common/components/ui/input";
import { opensKeyboardOnFocus } from "../chatbot.dialog";
import { chatFieldHints } from "../chatbot.field";
import type { ChatStep } from "../chatbot.vm";

const ERROR_ID = "chatbot-field-error";

interface ChatAnswerBarProps {
  step: ChatStep | undefined;
  value: string;
  error: string | null;
  /** Cambia con cada error: el mismo texto se vuelve a anunciar. */
  errorCount: number;
  /** El error es del valor escrito (no de la red). */
  isInvalid: boolean;
  isPending: boolean;
  /** Responde la IA: se puede detener, y «Atrás» la descarta. */
  onStop?: () => void;
  isSubmitDisabled: boolean;
  canGoBack: boolean;
  onChange: (value: string) => void;
  /** El navegador rechaza el valor (p. ej. un email sin @): se muestra junto al campo en vez de en su globo. */
  onInvalid: (value: string) => void;
  onSubmit: () => void;
  onGoBack: () => void;
}

// Pie del chat: campo de texto del paso (si lo pide) y «Atrás».
export function ChatAnswerBar({
  step, value, error, errorCount, isInvalid, isPending, onStop, isSubmitDisabled, canGoBack, onChange, onInvalid, onSubmit, onGoBack,
}: ChatAnswerBarProps) {
  const field = step?.isUserInput ? chatFieldHints(step) : null;

  return (
    <CardFooter className="border-t p-3 sm:p-4 bg-gray-50 dark:bg-gray-800 shrink-0 w-full flex flex-col items-start">
      {/* Siempre en el DOM: una región viva que aparece ya con texto no se anuncia de forma fiable. */}
      <div id={ERROR_ID} role="alert" className="w-full text-left text-xs text-destructive-text">
        {error && <p key={errorCount} className="mb-2">{error}</p>}
      </div>
      {step && field ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            // Si el valor no es válido, el error se lee al estar en el campo. Con un valor válido, el foco lo decide
            // el paso siguiente. Al omitir un campo en táctil no se enfoca: abriría el teclado un instante.
            if (value || !opensKeyboardOnFocus()) event.currentTarget.querySelector("input")?.focus();
            onSubmit();
          }}
          className="flex w-full items-center space-x-2"
        >
          {canGoBack && (
            <Button type="button" variant="ghost" size="icon" onClick={onGoBack} aria-label="Atrás" data-chat-focus="back" className="focus-visible:ring-foreground" disabled={isPending}>
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            </Button>
          )}
          {/* `readOnly` y no `disabled` mientras se procesa: conserva el foco y el teclado en pantalla. */}
          <Input
            name="respuesta"
            type={step.inputType || "text"}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onInvalid={(event) => {
              event.preventDefault();
              onInvalid(event.currentTarget.value);
              event.currentTarget.focus();
            }}
            placeholder={step.inputPlaceholder || "Escribe tu mensaje..."}
            autoComplete={field.autoComplete}
            enterKeyHint="send"
            aria-label={field.label}
            aria-invalid={isInvalid}
            aria-describedby={error ? ERROR_ID : undefined}
            data-chat-focus="field"
            className="flex-1 text-[16px] sm:text-sm min-w-0 focus-visible:ring-foreground"
            readOnly={isPending || onStop !== undefined}
          />
          {/* Al lado de «Enviar», no en su sitio: un doble clic al enviar la detendría. */}
          {onStop && (
            <Button type="button" variant="outline" size="sm" onClick={onStop} className="focus-visible:ring-foreground">
              <Square aria-hidden="true" className="size-3.5 fill-current" /> Detener
            </Button>
          )}
          <Button type="submit" size="icon" disabled={isSubmitDisabled} aria-label="Enviar respuesta" className="bg-[#5c7081] hover:bg-[#4c5d6b] focus-visible:ring-foreground">
            <Send aria-hidden="true" className="h-4 w-4" />
          </Button>
        </form>
      ) : (
        canGoBack && (
          <Button type="button" variant="outline" onClick={onGoBack} data-chat-focus="back" className="focus-visible:ring-foreground" disabled={isPending}>
            <ArrowLeft aria-hidden="true" className="h-4 w-4" /> Atrás
          </Button>
        )
      )}
    </CardFooter>
  );
}
