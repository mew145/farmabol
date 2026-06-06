import { createClient } from "@supabase/supabase-js";

// ---------------------------------------------------------------------
// CAPA DE DATOS
// Cliente Supabase con service_role: usado SOLO en el servidor
// (API routes). Tiene permisos totales, nunca debe llegar al navegador.
// ---------------------------------------------------------------------
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  throw new Error(
    "Faltan variables de entorno NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY"
  );
}

export const supabaseAdmin = createClient(url, serviceKey, {
  auth: { persistSession: false },
});
