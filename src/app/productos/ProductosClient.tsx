"use client";

import { useEffect, useState, useCallback } from "react";

interface Producto {
  id: number;
  codigo: string;
  nombre: string;
  precio: number;
  stock: number;
  laboratorio: string;
}

type Form = Omit<Producto, "id">;

const VACIO: Form = {
  codigo: "",
  nombre: "",
  precio: 0,
  stock: 0,
  laboratorio: "",
};

export default function ProductosClient() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [form, setForm] = useState<Form>(VACIO);
  const [editId, setEditId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    const res = await fetch("/api/productos");
    if (res.ok) setProductos((await res.json()).productos);
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  function resetForm() {
    setForm(VACIO);
    setEditId(null);
    setError("");
  }

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const url = editId ? `/api/productos/${editId}` : "/api/productos";
    const method = editId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (!res.ok) {
      setError((await res.json()).error ?? "Error al guardar");
      return;
    }

    resetForm();
    cargar();
  }

  function editar(p: Producto) {
    setEditId(p.id);
    setForm({
      codigo: p.codigo,
      nombre: p.nombre,
      precio: p.precio,
      stock: p.stock,
      laboratorio: p.laboratorio,
    });
  }

  async function eliminar(id: number) {
    if (!confirm("¿Eliminar este producto?")) return;
    const res = await fetch(`/api/productos/${id}`, { method: "DELETE" });
    if (res.ok) cargar();
    else setError((await res.json()).error ?? "No se pudo eliminar");
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
      {/* Formulario CRUD */}
      <form
        onSubmit={guardar}
        className="h-fit rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h2 className="mb-4 text-lg font-semibold">
          {editId ? "Editar producto" : "Nuevo producto"}
        </h2>

        {error && (
          <div className="mb-3 rounded bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <Campo
          label="Codigo"
          value={form.codigo}
          onChange={(v) => setForm({ ...form, codigo: v })}
        />
        <Campo
          label="Nombre"
          value={form.nombre}
          onChange={(v) => setForm({ ...form, nombre: v })}
        />
        <Campo
          label="Precio (Bs)"
          type="number"
          value={String(form.precio)}
          onChange={(v) => setForm({ ...form, precio: Number(v) })}
        />
        <Campo
          label="Stock"
          type="number"
          value={String(form.stock)}
          onChange={(v) => setForm({ ...form, stock: Number(v) })}
        />
        <Campo
          label="Laboratorio"
          value={form.laboratorio}
          onChange={(v) => setForm({ ...form, laboratorio: v })}
        />

        <div className="mt-4 flex gap-2">
          <button className="flex-1 rounded bg-brand py-2 font-semibold text-white hover:bg-brand-dark">
            {editId ? "Actualizar" : "Crear"}
          </button>
          {editId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded border border-slate-300 px-4 py-2 text-slate-600 hover:bg-slate-50"
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      {/* Tabla */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-left text-slate-600">
            <tr>
              <th className="px-4 py-2">Codigo</th>
              <th className="px-4 py-2">Nombre</th>
              <th className="px-4 py-2">Lab.</th>
              <th className="px-4 py-2 text-right">Precio</th>
              <th className="px-4 py-2 text-right">Stock</th>
              <th className="px-4 py-2 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {productos.map((p) => (
              <tr key={p.id} className="border-t border-slate-100">
                <td className="px-4 py-2 font-mono text-xs">{p.codigo}</td>
                <td className="px-4 py-2">{p.nombre}</td>
                <td className="px-4 py-2">{p.laboratorio}</td>
                <td className="px-4 py-2 text-right">{Number(p.precio).toFixed(2)}</td>
                <td className="px-4 py-2 text-right">
                  <span
                    className={
                      p.stock < 5
                        ? "rounded bg-red-100 px-2 py-0.5 font-semibold text-red-700"
                        : ""
                    }
                  >
                    {p.stock}
                  </span>
                </td>
                <td className="px-4 py-2 text-right">
                  <button
                    onClick={() => editar(p)}
                    className="mr-2 text-brand hover:underline"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => eliminar(p.id)}
                    className="text-red-600 hover:underline"
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Campo({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <div className="mb-3">
      <label className="mb-1 block text-sm font-medium">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded border border-slate-300 px-3 py-2 outline-none focus:border-brand"
        required
      />
    </div>
  );
}
