import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { requireRol } from "@/lib/guard";

type Params = { params: { id: string } };

// PUT /api/productos/:id  -> actualizar (solo ADMIN)
export async function PUT(req: Request, { params }: Params) {
  const auth = await requireRol("ADMIN");
  if (!auth.ok) return auth.response;

  const body = await req.json();
  const { codigo, nombre, precio, stock, laboratorio } = body;

  const { data, error } = await supabaseAdmin
    .from("productos")
    .update({
      codigo,
      nombre,
      precio: Number(precio),
      stock: Number(stock),
      laboratorio,
    })
    .eq("id", params.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ producto: data });
}

// DELETE /api/productos/:id  -> eliminar (solo ADMIN)
export async function DELETE(_req: Request, { params }: Params) {
  const auth = await requireRol("ADMIN");
  if (!auth.ok) return auth.response;

  const { error } = await supabaseAdmin
    .from("productos")
    .delete()
    .eq("id", params.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
