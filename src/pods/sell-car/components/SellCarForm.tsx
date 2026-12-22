"use client";

import { ChevronDownIcon } from "lucide-react";
import { useActionState, useEffect, useRef, type ComponentProps, type FormEvent } from "react";
import { SubmitButton } from "@/common/components/SubmitButton";
import { Card, CardContent } from "@/common/components/ui/card";
import { Input } from "@/common/components/ui/input";
import { Label } from "@/common/components/ui/label";
import { Textarea } from "@/common/components/ui/textarea";
import { cn } from "@/common/helpers/cn";
import { submitSellCarForm } from "../api/sell-car.actions";
import { FUEL_TYPES, SELL_CAR_LIMITS, initialSellCarState, type SellCarField } from "../sell-car.vm";

type InputField = Exclude<SellCarField, "fuel" | "comments">;
type FieldConfig = { field: InputField; label: string; input: ComponentProps<"input"> };

const L = SELL_CAR_LIMITS;
const identifier = { autoCapitalize: "none", autoCorrect: "off", spellCheck: false } as const;
// Año y kilómetros: texto con teclado numérico (no `type="number"`: rueda del ratón, flechas y «e» aceptada).
const numeric = { inputMode: "numeric", autoComplete: "off", enterKeyHint: "next" } as const;

const PERSONAL: FieldConfig[][] = [
  [
    { field: "name", label: "Nombre completo", input: { autoComplete: "name", minLength: L.name.min, maxLength: L.name.max, placeholder: "Tu nombre" } },
    { field: "email", label: "Email", input: { type: "email", autoComplete: "email", maxLength: L.email.max, placeholder: "tu@email.com", ...identifier } },
  ],
  [{ field: "phone", label: "Teléfono", input: { type: "tel", autoComplete: "tel", minLength: L.phone.min, maxLength: L.phone.max, placeholder: "600 123 456" } }],
];

const VEHICLE: FieldConfig[] = [
  { field: "brand", label: "Marca", input: { autoComplete: "off", maxLength: L.brand.max, placeholder: "Ej: Audi, BMW..." } },
  { field: "model", label: "Modelo", input: { autoComplete: "off", maxLength: L.model.max, placeholder: "Ej: A4, Serie 3..." } },
];

const NUMBERS: FieldConfig[] = [
  { field: "year", label: "Año", input: { ...numeric, minLength: L.year.length, maxLength: L.year.length, placeholder: "Ej: 2018" } },
  { field: "kilometers", label: "Kilómetros", input: { ...numeric, maxLength: L.kilometers.max, placeholder: "Ej: 120000" } },
];

const ORDER: SellCarField[] = ["name", "email", "phone", "brand", "model", "year", "kilometers", "fuel", "comments"];
const fieldId = (field: SellCarField) => `sell-car-${field}`;
const errorId = (field: SellCarField) => `sell-car-${field}-error`;
const legendClass = "text-lg font-semibold";

/**
 * Formulario de vender tu coche (AC-15, AC-17, AC-18). Isla de cliente solo por `useActionState` y el foco tras
 * enviar. Es un <form action> con Server Action: sin JavaScript se envía igual y el servidor responde con la página
 * ya pintada con los errores y los valores. `noValidate`: los mensajes junto a cada campo son siempre los del
 * servidor, en español; `required`/`minLength`/`type` se quedan como pistas. El combustible es un <select> nativo:
 * el de Radix necesita JavaScript para abrirse y sin él no se podría elegir.
 */
export default function SellCarForm() {
  const [state, formAction, isPending] = useActionState(submitSellCarForm, initialSellCarState);
  const formRef = useRef<HTMLFormElement>(null);

  const fieldErrors = state.fieldErrors ?? {};
  const firstInvalid = ORDER.find((field) => fieldErrors[field]?.length);

  // Con JavaScript, tras un envío con errores el foco va al primer campo inválido, que lee su error
  // (guía accessible-error-announcement). Cada respuesta es un objeto nuevo: se repite aunque el error no cambie.
  useEffect(() => {
    const field = ORDER.find((name) => state.fieldErrors?.[name]?.length);
    const control = field && formRef.current?.elements.namedItem(field);
    if (control instanceof HTMLElement) control.focus();
  }, [state]);

  const fieldProps = (field: SellCarField) => ({
    id: fieldId(field),
    name: field,
    required: field !== "comments",
    defaultValue: state.values[field],
    // "false" explícito hasta que haya error (Firefox y Safari dan por inválido un `required` vacío).
    "aria-invalid": Boolean(fieldErrors[field]),
    "aria-describedby": fieldErrors[field] ? errorId(field) : undefined,
    // Sin JavaScript, `autofocus` lleva al primer error al cargar la respuesta.
    autoFocus: firstInvalid === field,
  });

  const renderInput = ({ field, label, input }: FieldConfig) => (
    <div key={field} className="flex flex-col gap-2">
      <Label htmlFor={fieldId(field)}>{label}</Label>
      <Input className="h-11" {...input} {...fieldProps(field)} />
      <FieldError field={field} messages={fieldErrors[field]} />
    </div>
  );

  // Mientras se envía, un segundo clic no repite el envío (ni los emails). No se desactiva el botón: perdería el foco.
  const preventDoubleSubmit = (event: FormEvent) => {
    if (isPending) event.preventDefault();
  };

  return (
    <Card className="shadow-lg border-0">
      <CardContent className="p-6 md:p-8">
        <form ref={formRef} action={formAction} onSubmit={preventDoubleSubmit} noValidate className="space-y-6" aria-labelledby="valuation-title">
          <p className="text-sm text-muted-foreground">Todos los campos son obligatorios salvo los comentarios.</p>
          <fieldset className="space-y-4">
            <legend className={legendClass}>Datos personales</legend>
            {PERSONAL.map((row) => (
              <div key={row[0].field} className={cn("grid grid-cols-1 gap-4", row.length > 1 && "md:grid-cols-2")}>
                {row.map(renderInput)}
              </div>
            ))}
          </fieldset>

          <fieldset className="space-y-4">
            <legend className={legendClass}>Datos del vehículo</legend>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">{VEHICLE.map(renderInput)}</div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {NUMBERS.map(renderInput)}
              <div className="flex flex-col gap-2">
                <Label htmlFor={fieldId("fuel")}>Combustible</Label>
                <div className="relative">
                  {/* `key`: React no aplica a un <select> los cambios de `defaultValue` tras montarlo, y el reinicio del
                      formulario tras la acción lo dejaría vacío; al cambiar el valor guardado se vuelve a montar. */}
                  <select
                    key={state.values.fuel}
                    autoComplete="off"
                    className={cn(
                      "flex h-11 w-full appearance-none rounded-md border border-input bg-background py-2 pr-9 pl-3 text-base ring-offset-background md:text-sm",
                      "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                      "aria-invalid:border-destructive invalid:text-muted-foreground",
                    )}
                    {...fieldProps("fuel")}
                  >
                    <option value="" disabled>
                      Tipo de combustible
                    </option>
                    {FUEL_TYPES.map((fuel) => (
                      <option key={fuel} value={fuel} className="text-foreground">
                        {fuel}
                      </option>
                    ))}
                  </select>
                  <ChevronDownIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 opacity-50" />
                </div>
                <FieldError field="fuel" messages={fieldErrors.fuel} />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor={fieldId("comments")}>Comentarios adicionales (opcional)</Label>
              <Textarea
                rows={4}
                maxLength={L.comments.max}
                placeholder="Cuéntanos más sobre tu vehículo (estado, equipamiento, etc.)"
                {...fieldProps("comments")}
              />
              <FieldError field="comments" messages={fieldErrors.comments} />
            </div>
          </fieldset>

          <SubmitButton pendingText="Enviando..." className="h-12 w-full text-base">
            Solicitar valoración gratuita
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
          <p className="text-sm text-center text-gray-500">
            Al enviar este formulario, aceptas nuestra política de privacidad y el tratamiento de tus datos.
          </p>
        </form>
      </CardContent>
    </Card>
  );
}

function FieldError({ field, messages }: { field: SellCarField; messages?: string[] }) {
  if (!messages?.length) return null;
  return (
    <p id={errorId(field)} className="text-sm text-destructive-text">
      {messages[0]}
    </p>
  );
}
