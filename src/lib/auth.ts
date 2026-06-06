import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

// ---------------------------------------------------------------------
// CAPA DE NEGOCIO - Autenticacion
// Sesion basada en JWT firmado, guardado en cookie httpOnly.
// ---------------------------------------------------------------------
export type Rol = "ADMIN" | "VENDEDOR";

export interface Sesion {
  id: number;
  username: string;
  nombre: string;
  rol: Rol;
}

const COOKIE = "farmabol_session";

function secret(): Uint8Array {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error("Falta JWT_SECRET");
  return new TextEncoder().encode(s);
}

export async function crearToken(sesion: Sesion): Promise<string> {
  return new SignJWT({ ...sesion })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(secret());
}

export async function verificarToken(token: string): Promise<Sesion | null> {
  try {
    const { payload } = await jwtVerify(token, secret());
    return {
      id: payload.id as number,
      username: payload.username as string,
      nombre: payload.nombre as string,
      rol: payload.rol as Rol,
    };
  } catch {
    return null;
  }
}

// Helpers para API routes -------------------------------------------------
export async function setSessionCookie(token: string) {
  cookies().set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
}

export async function clearSessionCookie() {
  cookies().delete(COOKIE);
}

export async function getSesion(): Promise<Sesion | null> {
  const token = cookies().get(COOKIE)?.value;
  if (!token) return null;
  return verificarToken(token);
}

export const COOKIE_NAME = COOKIE;
