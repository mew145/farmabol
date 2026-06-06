import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { requireRol } from "@/lib/guard";

// GET /api/productos  -> listar (ADMIN y VENDEDOR pueden consultar stock)
export async function GET() {
  const auth = await requireRol("ADMIN", "VENDEDOR");
  if (!auth.ok) return auth.response;

  const { data, error } = await supabaseAdmin
    .from("productos")
    .select("*")
    .order("nombre");

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ productos: data });
}

// POST /api/productos  -> crear (solo ADMIN)
export async function POST(req: Request) {
  const auth = await requireRol("ADMIN");
  if (!auth.ok) return auth.response;

  const body = await req.json();
  const { codigo, nombre, precio, stock, laboratorio } = body;

  const faltaPrecio = precio === null || precio === undefined;
  const faltaStock = stock === null || stock === undefined;
  if (!codigo || !nombre || faltaPrecio || faltaStock || !laboratorio) {
    return NextResponse.json({ error: "Campos incompletos" }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from("productos")
    .insert({
      codigo,
      nombre,
      precio: Number(precio),
      stock: Number(stock),
      laboratorio,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ producto: data }, { status: 201 });
}
