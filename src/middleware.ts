import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

// ---------------------------------------------------------------------
// Middleware: protege rutas privadas. Sin sesion valida -> /login.
// Corre en el edge, por eso verifica el JWT directamente (sin next/headers).
// ---------------------------------------------------------------------
const RUTAS_PRIVADAS = ["/dashboard", "/productos", "/ventas"];

async function sesionValida(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    await jwtVerify(token, secret);
    return true;
  } catch {
    return false;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const esPrivada = RUTAS_PRIVADAS.some((r) => pathname.startsWith(r));

  if (!esPrivada) return NextResponse.next();

  const token = req.cookies.get("farmabol_session")?.value;
  if (await sesionValida(token)) return NextResponse.next();

  const url = req.nextUrl.clone();
  url.pathname = "/login";
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/dashboard/:path*", "/productos/:path*", "/ventas/:path*"],
};
