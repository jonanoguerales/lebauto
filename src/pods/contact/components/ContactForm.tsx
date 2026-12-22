"use client";

import { useActionState, useEffect, useRef, type ComponentProps, type FormEvent } from "react";
import { SubmitButton } from "@/common/components/SubmitButton";
import { Card, CardContent } from "@/common/components/ui/card";
import { Input } from "@/common/components/ui/input";
import { Label } from "@/common/components/ui/label";
import { Textarea } from "@/common/components/ui/textarea";
import { cn } from "@/common/helpers/cn";
import { submitContactForm } from "../api/contact.actions";
import { CONTACT_LIMITS, initialContactState, type ContactField } from "../contact.vm";

type FieldConfig = {
  field: Exclude<ContactField, "message">;
  label: string;
  input: ComponentProps<"input">;
};

const L = CONTACT_LIMITS;
const identifier = { autoCapitalize: "none", autoCorrect: "off", spellCheck: false } as const;

const FIELDS: FieldConfig[] = [
  { field: "name", label: "Nombre", input: { autoComplete: "given-name", minLength: L.name.min, maxLength: L.name.max, placeholder: "Introduce tu nombre" } },
  { field: "surnames", label: "Apellidos", input: { autoComplete: "family-name", minLength: L.surnames.min, maxLength: L.surnames.max, placeholder: "Introduce tus apellidos" } },
  { field: "email", label: "Email", input: { type: "email", autoComplete: "email", maxLength: L.email.max, placeholder: "tu@email.com", ...identifier } },
  { field: "phone", label: "Teléfono", input: { type: "tel", autoComplete: "tel", minLength: L.phone.min, maxLength: L.phone.max, placeholder: "600 123 456" } },
];

const ORDER: ContactField[] = ["name", "surnames", "email", "phone", "message"];
const errorId = (field: ContactField) => `contact-${field}-error`;

/**
 * Formulario de contacto (AC-16, AC-17, AC-18). Isla de cliente solo por `useActionState` y el foco tras enviar.
 * Es un <form action> con Server Action: sin JavaScript se envía igual y el servidor responde con la página ya
 * pintada con los errores y los valores. `noValidate`: los mensajes junto a cada campo son siempre los del servidor,
 * en español, en vez de las burbujas del navegador; `required`/`minLength`/`type` se quedan como pistas.
 */
export function ContactForm() {
  const [state, formAction, isPending] = useActionState(submitContactForm, initialContactState);
  const fieldRefs = useRef<Partial<Record<ContactField, HTMLInputElement | HTMLTextAreaElement | null>>>({});

  const fieldErrors = state.fieldErrors ?? {};
  const firstInvalid = ORDER.find((field) => fieldErrors[field]?.length);

  // Con JavaScript, tras un envío con errores el foco va al primer campo inválido, que lee su error
  // (guía accessible-error-announcement). Cada respuesta es un objeto nuevo: se repite aunque el error no cambie.
  useEffect(() => {
    const field = ORDER.find((name) => state.fieldErrors?.[name]?.length);
    if (field) fieldRefs.current[field]?.focus();
  }, [state]);

  const fieldProps = (field: ContactField) => ({
    id: `contact-${field}`,
    name: field,
    required: true,
    defaultValue: state.values[field],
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
    <Card className="border-0 shadow-lg">
      <CardContent className="p-6 md:p-8">
        <form action={formAction} onSubmit={preventDoubleSubmit} noValidate className="space-y-6" aria-labelledby="contact-form-title">
          <h3 id="contact-form-title" className="sr-only">Formulario de contacto</h3>
          <p className="text-sm text-muted-foreground">Todos los campos son obligatorios.</p>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {FIELDS.map(({ field, label, input }) => (
              <div key={field} className="flex flex-col gap-2">
                <Label htmlFor={`contact-${field}`}>{label}</Label>
                <Input
                  ref={(el) => {
                    fieldRefs.current[field] = el;
                  }}
                  className="h-11"
                  {...input}
                  {...fieldProps(field)}
                />
                <FieldError field={field} messages={fieldErrors[field]} />
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="contact-message">Mensaje</Label>
            <Textarea
              ref={(el) => {
                fieldRefs.current.message = el;
              }}
              rows={6}
              minLength={L.message.min}
              maxLength={L.message.max}
              placeholder="Escribe tu mensaje aquí..."
              {...fieldProps("message")}
            />
            <FieldError field="message" messages={fieldErrors.message} />
          </div>
          <SubmitButton pendingText="Enviando..." className="h-12 w-full text-base">
            Enviar mensaje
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
      </CardContent>
    </Card>
  );
}

function FieldError({ field, messages }: { field: ContactField; messages?: string[] }) {
  if (!messages?.length) return null;
  return (
    <p id={errorId(field)} className="text-sm text-destructive-text">
      {messages[0]}
    </p>
  );
}
