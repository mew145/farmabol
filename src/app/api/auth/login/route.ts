import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { supabaseAdmin } from "@/lib/supabase";
import { crearToken, setSessionCookie } from "@/lib/auth";

// POST /api/auth/login  -> valida credenciales y abre sesion
export async function POST(req: Request) {
  const { username, password } = await req.json();

  if (!username || !password) {
    return NextResponse.json(
      { error: "Usuario y contrasena requeridos" },
      { status: 400 }
    );
  }

  const { data: usuario, error } = await supabaseAdmin
    .from("usuarios")
    .select("id, username, nombre, rol, password_hash")
    .eq("username", username)
    .single();

  if (error || !usuario) {
    return NextResponse.json({ error: "Credenciales invalidas" }, { status: 401 });
  }

  const valido = await bcrypt.compare(password, usuario.password_hash);
  if (!valido) {
    return NextResponse.json({ error: "Credenciales invalidas" }, { status: 401 });
  }

  const sesion = {
    id: usuario.id,
    username: usuario.username,
    nombre: usuario.nombre,
    rol: usuario.rol,
  };

  const token = await crearToken(sesion);
  await setSessionCookie(token);

  return NextResponse.json({ usuario: sesion });
}
