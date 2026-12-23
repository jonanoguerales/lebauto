"use client";

import { useEffect, useRef } from "react";
import { FormMessage } from "@/common/components/FormMessage";
import { SubmitButton } from "@/common/components/SubmitButton";
import { Input } from "@/common/components/ui/input";
import { Label } from "@/common/components/ui/label";
import { useFormAction } from "@/common/hooks/useFormAction";
import { signInAction } from "../api/sign-in.actions";
import { SIGN_IN_MESSAGES } from "../sign-in.mappers";
import { initialSignInState, type SignInField, type SignInState } from "../sign-in.schema";

const onFailure = (formData: FormData): SignInState => ({
  status: "error",
  message: SIGN_IN_MESSAGES.unconfirmed,
  email: String(formData.get("email") ?? ""),
  unconfirmed: true,
});
const errorId = (field: SignInField) => `${field}-error`;

// Formulario de inicio de sesión (AC-22). Isla de cliente solo por `useFormAction` (errores devueltos por la
// acción) y el foco tras un error. Es un <form action> con Server Action: sin JavaScript se envía igual y el
// servidor responde con la página ya pintada con el error; `autoFocus` (atributo HTML) pone el foco también ahí.
export function SignInForm() {
  const [state, formAction] = useFormAction(signInAction, onFailure, initialSignInState);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);

  const error = state.status === "error" ? state : null;
  const fieldErrors = error?.fieldErrors ?? {};
  const firstInvalid: SignInField | null = fieldErrors.email ? "email" : fieldErrors.password ? "password" : null;

  // Tras un envío fallido el foco va al primer campo con error o al mensaje general, para que el lector de
  // pantalla lo lea (guía accessible-error-announcement). Cada respuesta es un objeto nuevo: se repite el foco
  // aunque el error sea el mismo que el anterior.
  useEffect(() => {
    if (state.status !== "error") return;
    const field = state.fieldErrors?.email ? emailRef : state.fieldErrors?.password ? passwordRef : summaryRef;
    field.current?.focus();
  }, [state]);

  const fieldProps = (field: SignInField) => ({
    "aria-invalid": Boolean(fieldErrors[field]),
    "aria-describedby": fieldErrors[field] ? errorId(field) : undefined,
    autoFocus: firstInvalid === field,
  });

  return (
    <form
      action={formAction}
      // React reinicia el formulario tras cada acción. Si no hubo respuesta se cancela ese reinicio, para no volver a
      // escribir la contraseña; así no pasa por el estado ni por el HTML.
      onReset={(event) => {
        if (error?.unconfirmed) event.preventDefault();
      }}
      className="flex min-w-64 flex-col gap-4"
    >
      <h1 className="mb-4 text-2xl font-medium">Iniciar sesión</h1>
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input
          ref={emailRef}
          id="email"
          type="email"
          name="email"
          autoComplete="username"
          spellCheck={false}
          placeholder="tu@email.com"
          defaultValue={error?.email}
          required
          {...fieldProps("email")}
        />
        <FieldError field="email" messages={fieldErrors.email} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Contraseña</Label>
        <Input
          ref={passwordRef}
          id="password"
          type="password"
          name="password"
          autoComplete="current-password"
          enterKeyHint="done"
          placeholder="Tu contraseña"
          required
          {...fieldProps("password")}
        />
        <FieldError field="password" messages={fieldErrors.password} />
      </div>
      <SubmitButton pendingText="Entrando..." className="mt-2">
        Entrar
      </SubmitButton>
      {error?.message && (
        // Patrón de resumen de errores de GOV.UK: contenedor enfocable (tabIndex -1) con una región role="alert".
        <div
          ref={summaryRef}
          tabIndex={-1}
          autoFocus={!firstInvalid}
          className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <div role="alert">
            <FormMessage message={{ error: error.message }} />
          </div>
        </div>
      )}
    </form>
  );
}

function FieldError({ field, messages }: { field: SignInField; messages?: string[] }) {
  if (!messages?.length) return null;
  return (
    <p id={errorId(field)} className="text-sm text-destructive-text">
      {messages[0]}
    </p>
  );
}
