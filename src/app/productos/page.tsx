import { redirect } from "next/navigation";
import { getSesion } from "@/lib/auth";
import Navbar from "@/components/Navbar";
import ProductosClient from "./ProductosClient";

export const dynamic = "force-dynamic";

export default async function ProductosPage() {
  const sesion = await getSesion();
  if (!sesion) redirect("/login");
  // Solo ADMIN gestiona productos
  if (sesion.rol !== "ADMIN") redirect("/dashboard");

  return (
    <div>
      <Navbar nombre={sesion.nombre} rol={sesion.rol} />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold text-slate-800">
          Gestion de Productos
        </h1>
        <ProductosClient />
      </main>
    </div>
  );
}
