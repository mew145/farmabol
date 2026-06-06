"use client";

import { useEffect, useState, useCallback } from "react";

interface Producto {
  id: number;
  codigo: string;
  nombre: string;
  precio: number;
  stock: number;
}

interface Venta {
  id: number;
  cantidad: number;
  total: number;
  fecha: string;
  productos: { nombre: string; codigo: string } | null;
  usuarios: { nombre: string } | null;
}

export default function VentasClient() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [productoId, setProductoId] = useState("");
  const [cantidad, setCantidad] = useState(1);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  const cargar = useCallback(async () => {
    const [rp, rv] = await Promise.all([
      fetch("/api/productos"),
      fetch("/api/ventas"),
    ]);
    if (rp.ok) setProductos((await rp.json()).productos);
    if (rv.ok) setVentas((await rv.json()).ventas);
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const seleccionado = productos.find((p) => String(p.id) === productoId);
  const totalEstimado = seleccionado
    ? (Number(seleccionado.precio) * cantidad).toFixed(2)
    : "0.00";

  async function registrar(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setOk("");

    if (!productoId) {
      setError("Seleccione un producto");
      return;
    }

    const res = await fetch("/api/ventas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ producto_id: Number(productoId), cantidad }),
    });

    if (!res.ok) {
      setError((await res.json()).error ?? "Error al registrar venta");
      return;
    }

    setOk("Venta registrada. Stock actualizado.");
    setProductoId("");
    setCantidad(1);
    cargar();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
      {/* Formulario de venta */}
      <form
        onSubmit={registrar}
        className="h-fit rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h2 className="mb-4 text-lg font-semibold">Nueva venta</h2>

        {error && (
          <div className="mb-3 rounded bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
        {ok && (
          <div className="mb-3 rounded bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            {ok}
          </div>
        )}

        <label className="mb-1 block text-sm font-medium">Producto</label>
        <select
          value={productoId}
          onChange={(e) => setProductoId(e.target.value)}
          className="mb-3 w-full rounded border border-slate-300 px-3 py-2 outline-none focus:border-brand"
        >
          <option value="">— Seleccionar —</option>
          {productos.map((p) => (
            <option key={p.id} value={p.id} disabled={p.stock === 0}>
              {p.nombre} (stock: {p.stock}) - Bs {Number(p.precio).toFixed(2)}
            </option>
          ))}
        </select>

        <label className="mb-1 block text-sm font-medium">Cantidad</label>
        <input
          type="number"
          min={1}
          max={seleccionado?.stock ?? undefined}
          value={cantidad}
          onChange={(e) => setCantidad(Math.max(1, Number(e.target.value)))}
          className="mb-4 w-full rounded border border-slate-300 px-3 py-2 outline-none focus:border-brand"
        />

        <div className="mb-4 rounded bg-slate-50 px-3 py-2 text-sm">
          Total estimado:{" "}
          <span className="font-bold text-brand-dark">Bs {totalEstimado}</span>
        </div>

        <button className="w-full rounded bg-brand py-2 font-semibold text-white hover:bg-brand-dark">
          Registrar venta
        </button>
      </form>

      {/* Historial */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-left text-slate-600">
            <tr>
              <th className="px-4 py-2">Fecha</th>
              <th className="px-4 py-2">Producto</th>
              <th className="px-4 py-2">Vendedor</th>
              <th className="px-4 py-2 text-right">Cant.</th>
              <th className="px-4 py-2 text-right">Total (Bs)</th>
            </tr>
          </thead>
          <tbody>
            {ventas.map((v) => (
              <tr key={v.id} className="border-t border-slate-100">
                <td className="px-4 py-2 text-xs text-slate-500">
                  {new Date(v.fecha).toLocaleString("es-BO")}
                </td>
                <td className="px-4 py-2">{v.productos?.nombre ?? "—"}</td>
                <td className="px-4 py-2">{v.usuarios?.nombre ?? "—"}</td>
                <td className="px-4 py-2 text-right">{v.cantidad}</td>
                <td className="px-4 py-2 text-right font-semibold">
                  {Number(v.total).toFixed(2)}
                </td>
              </tr>
            ))}
            {ventas.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-400">
                  Sin ventas registradas.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
