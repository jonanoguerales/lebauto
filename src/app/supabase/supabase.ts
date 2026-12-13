import { createClient } from "@/core/supabase/browser";

// Solo queda el cliente de navegador para src/utils/chatbot.ts (T-15d). El resto de funciones (coches, cargadores,
// imágenes y características) se ha pasado a Server Actions en los pods del dashboard (T-15).
export const supabaseClient = createClient();
