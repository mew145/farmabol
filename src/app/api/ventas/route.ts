import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { requireRol } from "@/lib/guard";

// GET /api/ventas  -> listar ventas con datos del producto (ADMIN y VENDEDOR)
export async function GET() {
  const auth = await requireRol("ADMIN", "VENDEDOR");
  if (!auth.ok) return auth.response;

  const { data, error } = await supabaseAdmin
    .from("ventas")
    .select("id, cantidad, total, fecha, productos(nombre, codigo), usuarios(nombre)")
    .order("fecha", { ascending: false })
    .limit(50);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ventas: data });
}

// POST /api/ventas  -> registrar venta (ADMIN y VENDEDOR)
// Usa la funcion SQL registrar_venta() que descuenta stock de forma atomica.
export async function POST(req: Request) {
  const auth = await requireRol("ADMIN", "VENDEDOR");
  if (!auth.ok) return auth.response;

  const { producto_id, cantidad } = await req.json();

  if (!producto_id || !cantidad || Number(cantidad) <= 0) {
    return NextResponse.json(
      { error: "producto_id y cantidad (>0) requeridos" },
      { status: 400 }
    );
  }

  const { data, error } = await supabaseAdmin.rpc("registrar_venta", {
    p_producto_id: Number(producto_id),
    p_usuario_id: auth.sesion.id,
    p_cantidad: Number(cantidad),
  });

  if (error) {
    // Errores de negocio (stock insuficiente, producto inexistente)
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ venta: data }, { status: 201 });
}
