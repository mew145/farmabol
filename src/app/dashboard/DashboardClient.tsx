"use client";

import { useEffect, useState, useCallback } from "react";

interface StockBajo {
  id: number;
  codigo: string;
  nombre: string;
  stock: number;
  laboratorio: string;
}

interface Data {
  stockBajo: StockBajo[];
  ventasDia: { cantidad: number; total: number };
}

export default function DashboardClient() {
  const [data, setData] = useState<Data | null>(null);

  const cargar = useCallback(async () => {
    const res = await fetch("/api/dashboard");
    if (res.ok) setData(await res.json());
  }, []);

  useEffect(() => {
    cargar();
    // refresco en tiempo real cada 10s
    const id = setInterval(cargar, 10_000);
    return () => clearInterval(id);
  }, [cargar]);

  if (!data) return <p className="text-slate-500">Cargando metricas...</p>;

  return (
    <div className="space-y-8">
      {/* Tarjetas resumen */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Tarjeta
          titulo="Ventas del dia (Bs)"
          valor={data.ventasDia.total.toFixed(2)}
          color="bg-emerald-500"
        />
        <Tarjeta
          titulo="N° ventas hoy"
          valor={String(data.ventasDia.cantidad)}
          color="bg-brand"
        />
        <Tarjeta
          titulo="Productos stock bajo"
          valor={String(data.stockBajo.length)}
          color="bg-amber-500"
        />
      </div>

      {/* Tabla stock bajo */}
      <section>
        <h2 className="mb-3 text-lg font-semibold text-slate-700">
          Productos con stock bajo (&lt; 5 unidades)
        </h2>
        {data.stockBajo.length === 0 ? (
          <p className="text-slate-500">Sin alertas de stock.</p>
        ) : (
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-sm">
              <thead className="bg-slate-100 text-left text-slate-600">
                <tr>
                  <th className="px-4 py-2">Codigo</th>
                  <th className="px-4 py-2">Nombre</th>
                  <th className="px-4 py-2">Laboratorio</th>
                  <th className="px-4 py-2 text-right">Stock</th>
                </tr>
              </thead>
              <tbody>
                {data.stockBajo.map((p) => (
                  <tr key={p.id} className="border-t border-slate-100">
                    <td className="px-4 py-2 font-mono text-xs">{p.codigo}</td>
                    <td className="px-4 py-2">{p.nombre}</td>
                    <td className="px-4 py-2">{p.laboratorio}</td>
                    <td className="px-4 py-2 text-right">
                      <span className="rounded bg-red-100 px-2 py-0.5 font-semibold text-red-700">
                        {p.stock}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function Tarjeta({
  titulo,
  valor,
  color,
}: {
  titulo: string;
  valor: string;
  color: string;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className={`mb-2 inline-block h-1.5 w-10 rounded ${color}`} />
      <p className="text-sm text-slate-500">{titulo}</p>
      <p className="text-3xl font-bold text-slate-800">{valor}</p>
    </div>
  );
}
