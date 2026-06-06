import { NextResponse } from "next/server";
import { getSesion, type Rol, type Sesion } from "@/lib/auth";

// ---------------------------------------------------------------------
// CAPA DE NEGOCIO - Autorizacion
// Helper unico para proteger API routes por rol. Evita duplicar la
// verificacion de sesion en cada endpoint.
// ---------------------------------------------------------------------
type GuardOk = { ok: true; sesion: Sesion };
type GuardErr = { ok: false; response: NextResponse };

export async function requireRol(...roles: Rol[]): Promise<GuardOk | GuardErr> {
  const sesion = await getSesion();

  if (!sesion) {
    return {
      ok: false,
      response: NextResponse.json({ error: "No autenticado" }, { status: 401 }),
    };
  }

  if (roles.length > 0 && !roles.includes(sesion.rol)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "No autorizado para esta accion" },
        { status: 403 }
      ),
    };
  }

  return { ok: true, sesion };
}
