import "server-only";

export { sendMail, sendCompanyMail, type MailContent, type MailMessage } from "./transporter";
export * from "./templates/valuation";
export { sendValuationEmail } from "./valuation";
export * from "./templates/phone-valuation";
export * from "./templates/contact";
export * from "./templates/car-lead";
export * from "./templates/support";
