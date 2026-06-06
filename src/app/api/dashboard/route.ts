import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { requireRol } from "@/lib/guard";

const STOCK_BAJO = 5;

// GET /api/dashboard  -> metricas en tiempo real (ADMIN y VENDEDOR)
//   - productos con stock bajo (< 5)
//   - total y cantidad de ventas del dia
export async function GET() {
  const auth = await requireRol("ADMIN", "VENDEDOR");
  if (!auth.ok) return auth.response;

  // Productos con stock bajo
  const { data: stockBajo, error: e1 } = await supabaseAdmin
    .from("productos")
    .select("id, codigo, nombre, stock, laboratorio")
    .lt("stock", STOCK_BAJO)
    .order("stock");

  if (e1) return NextResponse.json({ error: e1.message }, { status: 500 });

  // Ventas del dia (desde medianoche)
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
    ventasDia: {
      cantidad: ventasHoy?.length ?? 0,
      total: totalVentasDia,
    },
  });
}
