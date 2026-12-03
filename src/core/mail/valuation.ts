import "server-only";

import { valuationClientEmail, valuationCompanyEmail, type ValuationData, type ValuationSource } from "./templates/valuation";
import { sendCompanyMail, sendMail } from "./transporter";

// Solicitud de tasación (AC-15, AC-20): aviso al concesionario y copia al usuario. La comparten el formulario
// de vender tu coche y el flujo de venta del chatbot. Si falta la configuración CORREO_* o falla el envío,
// lanza: cada acción lo captura y devuelve su mensaje genérico.
export async function sendValuationEmail(data: ValuationData, source: ValuationSource = "Formulario Web") {
  await sendCompanyMail(valuationCompanyEmail(data, source));
  await sendMail({ to: data.email, ...valuationClientEmail(data) });
}
