// VERSION "ANTES" de src/app/api/ventas/route.ts  (con auth duplicada inline)
// Copia este contenido a src/app/api/ventas/route.ts para el commit "antes".
import { NextResponse } from "next/server";
import { getSesion } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";

export async function GET() {
  // --- bloque duplicado ---
  const sesion = await getSesion();
  if (!sesion) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }
  if (sesion.rol !== "ADMIN" && sesion.rol !== "VENDEDOR") {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }
  // -------------------------

  const { data, error } = await supabaseAdmin
    .from("ventas")
    .select("id, cantidad, total, fecha, productos(nombre, codigo), usuarios(nombre)")
    .order("fecha", { ascending: false })
    .limit(50);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ventas: data });
}

export async function POST(req: Request) {
  // --- bloque duplicado ---
  const sesion = await getSesion();
  if (!sesion) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }
  if (sesion.rol !== "ADMIN" && sesion.rol !== "VENDEDOR") {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }
  // -------------------------

  const { producto_id, cantidad } = await req.json();

  if (!producto_id || !cantidad || Number(cantidad) <= 0) {
    return NextResponse.json(
      { error: "producto_id y cantidad (>0) requeridos" },
      { status: 400 }
    );
  }

  const { data, error } = await supabaseAdmin.rpc("registrar_venta", {
    p_producto_id: Number(producto_id),
    p_usuario_id: sesion.id,
    p_cantidad: Number(cantidad),
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ venta: data }, { status: 201 });
}
