// VERSION "ANTES" de src/app/api/dashboard/route.ts  (con auth duplicada inline)
// Copia este contenido a src/app/api/dashboard/route.ts para el commit "antes".
import { NextResponse } from "next/server";
import { getSesion } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";

const STOCK_BAJO = 5;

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

  const { data: stockBajo, error: e1 } = await supabaseAdmin
    .from("productos")
    .select("id, codigo, nombre, stock, laboratorio")
    .lt("stock", STOCK_BAJO)
    .order("stock");

  if (e1) return NextResponse.json({ error: e1.message }, { status: 500 });

  const inicioDia = new Date();
  inicioDia.setHours(0, 0, 0, 0);

  const { data: ventasHoy, error: e2 } = await supabaseAdmin
    .from("ventas")
    .select("total")
    .gte("fecha", inicioDia.toISOString());

  if (e2) return NextResponse.json({ error: e2.message }, { status: 500 });

  const totalVentasDia = (ventasHoy ?? []).reduce(
    (acc, v) => acc + Number(v.total),
    0
  );

  return NextResponse.json({
    stockBajo,
    ventasDia: { cantidad: ventasHoy?.length ?? 0, total: totalVentasDia },
  });
}
