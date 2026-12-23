"use client";

import { ChevronDownIcon } from "lucide-react";
import { useActionState, useEffect, useRef, type ComponentProps, type FormEvent } from "react";
import { SubmitButton } from "@/common/components/SubmitButton";
import { Input } from "@/common/components/ui/input";
import { Label } from "@/common/components/ui/label";
import { Textarea } from "@/common/components/ui/textarea";
import { cn } from "@/common/helpers/cn";
import { submitCarContactForm } from "../api/car-contact.actions";
import {
  CAR_CONTACT_FIELDS,
  CAR_CONTACT_LIMITS as L,
  CONTACT_REASONS,
  carContactFieldId as fieldId,
  getCarPath,
  initialCarContactState,
  type CarContactField,
  type CarContactValues,
} from "../car-contact.vm";

type InputField = { field: Exclude<CarContactField, "reason" | "message">; label: string; input: ComponentProps<"input"> };

const INPUTS: InputField[] = [
  { field: "name", label: "Nombre", input: { autoComplete: "name", minLength: L.name.min, maxLength: L.name.max, placeholder: "Tu nombre" } },
  {
    field: "email",
    label: "Email",
    input: { type: "email", autoComplete: "email", maxLength: L.email.max, placeholder: "tu@email.com", autoCapitalize: "none", autoCorrect: "off", spellCheck: false },
  },
  { field: "phone", label: "Teléfono", input: { type: "tel", autoComplete: "tel", minLength: L.phone.min, maxLength: L.phone.max, placeholder: "600 123 456" } },
];

const errorId = (field: CarContactField) => `${fieldId(field)}-error`;

interface Props {
  slug: string;
  carName: string;
  /** `id` del encabezado que da nombre al formulario. */
  titleId: string;
}

/**
 * «Solicitar información» (AC-9, AC-16 a AC-18). Isla de cliente solo por `useActionState` y el foco tras enviar. Es un
 * <form action> con Server Action: sin JavaScript se envía igual y el servidor responde con la ficha ya pintada con los
 * errores y los valores. `noValidate`: los mensajes son siempre los del servidor, en español. «Motivo» va primero
 * porque es donde llevan los enlaces de la ficha: desde ahí se rellena el resto en orden.
 */
export function CarContactForm({ slug, carName, titleId }: Props) {
  // Permalink sin `#…`: sin JavaScript, el ancla con la que se llegó al formulario anularía el `autofocus` del error.
  const [state, formAction, isPending] = useActionState(submitCarContactForm, initialCarContactState, getCarPath(slug));
  const formRef = useRef<HTMLFormElement>(null);

  const fieldErrors = state.fieldErrors ?? {};
  const firstInvalid = CAR_CONTACT_FIELDS.find((field) => fieldErrors[field]?.length);
  const values: CarContactValues = state.values ?? {
    reason: "information",
    name: "",
    email: "",
    phone: "",
    message: `Hola, estoy interesado en el ${carName}. ¿Podrían darme más información?`,
  };

  // Con JavaScript, tras un envío con errores el foco va al primer campo inválido, que lee su error
  // (guía accessible-error-announcement). Cada respuesta es un objeto nuevo: se repite aunque el error no cambie.
  useEffect(() => {
    const field = CAR_CONTACT_FIELDS.find((name) => state.fieldErrors?.[name]?.length);
    const control = field && formRef.current?.elements.namedItem(field);
    if (control instanceof HTMLElement) control.focus();
  }, [state]);

  const fieldProps = (field: CarContactField) => ({
    id: fieldId(field),
    name: field,
    required: true,
    defaultValue: values[field],
    // "false" explícito hasta que haya error (Firefox y Safari dan por inválido un `required` vacío).
    "aria-invalid": Boolean(fieldErrors[field]),
    "aria-describedby": fieldErrors[field] ? errorId(field) : undefined,
    // Sin JavaScript, `autofocus` lleva al primer error al cargar la respuesta.
    autoFocus: firstInvalid === field,
  });

  // Mientras se envía, un segundo clic no repite el envío (ni los emails). No se desactiva el botón: perdería el foco.
  const preventDoubleSubmit = (event: FormEvent) => {
    if (isPending) event.preventDefault();
  };

  return (
    <form ref={formRef} action={formAction} onSubmit={preventDoubleSubmit} noValidate className="space-y-4" aria-labelledby={titleId}>
      <input type="hidden" name="slug" value={slug} />
      <p className="text-sm text-muted-foreground">Todos los campos son obligatorios.</p>
      <div className="flex flex-col gap-2">
        <Label htmlFor={fieldId("reason")}>Motivo</Label>
        <div className="relative">
          {/* `key`: React no aplica a un <select> los cambios de `defaultValue` tras montarlo, y el reinicio del
              formulario tras la acción volvería al motivo de partida; al cambiar el guardado se vuelve a montar. */}
          <select
            key={values.reason}
            className={cn(
              "flex h-11 w-full scroll-mt-40 appearance-none rounded-md border border-input bg-background py-2 pr-9 pl-3 text-base ring-offset-background md:text-sm",
              "focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2 aria-invalid:border-destructive",
            )}
            {...fieldProps("reason")}
          >
            {Object.entries(CONTACT_REASONS).map(([reason, label]) => (
              <option key={reason} value={reason}>
                {label}
              </option>
            ))}
          </select>
          <ChevronDownIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 opacity-50" />
        </div>
        <FieldError field="reason" messages={fieldErrors.reason} />
      </div>
      {INPUTS.map(({ field, label, input }) => (
        <div key={field} className="flex flex-col gap-2">
          <Label htmlFor={fieldId(field)}>{label}</Label>
          <Input className="h-11" {...input} {...fieldProps(field)} />
          <FieldError field={field} messages={fieldErrors[field]} />
        </div>
      ))}
      <div className="flex flex-col gap-2">
        <Label htmlFor={fieldId("message")}>Mensaje</Label>
        <Textarea
          rows={3}
          minLength={L.message.min}
          maxLength={L.message.max}
          className="text-base md:text-sm"
          {...fieldProps("message")}
        />
        <FieldError field="message" messages={fieldErrors.message} />
      </div>
      <SubmitButton pendingText="Enviando..." className="h-11 w-full">
        Enviar solicitud
      </SubmitButton>
      {/* Única región de resultado, siempre en el DOM para que el cambio se anuncie (role="status"). Sin
          JavaScript, `autofocus` la trae a la vista al cargar la respuesta. */}
      <div
        role="status"
        tabIndex={-1}
        autoFocus={Boolean(state.message)}
        className={cn(
          "rounded-sm text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          state.message && "border-l-2 px-4 py-1",
          state.status === "success" ? "border-foreground text-foreground" : "border-destructive-text text-destructive-text",
        )}
      >
        {state.message}
      </div>
    </form>
  );
}

function FieldError({ field, messages }: { field: CarContactField; messages?: string[] }) {
  if (!messages?.length) return null;
  return (
    <p id={errorId(field)} className="text-sm text-destructive-text">
      {messages[0]}
    </p>
  );
}
