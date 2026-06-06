// =====================================================================
// Seed alternativo via Node (opcional).
// Util si prefieres no usar el editor SQL de Supabase para los usuarios,
// o para regenerar los hashes de contrasena.
//
// Uso:
//   1) Crea las tablas ejecutando supabase/schema.sql (sin el bloque SEED),
//      o ejecuta el schema completo y luego este script para re-sembrar.
//   2) node scripts/seed.mjs
//
// Requiere las variables en .env.local
// =====================================================================
import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";
import { readFileSync } from "node:fs";

// Carga simple de .env.local
try {
  const env = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
  for (const line of env.split("\n")) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m) process.env[m[1]] = m[2];
  }
} catch {
  // si no existe, se usan las variables ya presentes en el entorno
}

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } }
);

const usuarios = [
  { username: "admin", password: "admin123", nombre: "Administrador General", rol: "ADMIN" },
  { username: "vendedor", password: "vende123", nombre: "Vendedor Sucursal 1", rol: "VENDEDOR" },
];

const productos = [
  { codigo: "PARA500", nombre: "Paracetamol 500mg x10", precio: 12.5, stock: 120, laboratorio: "Bago" },
  { codigo: "IBUP400", nombre: "Ibuprofeno 400mg x10", precio: 18.0, stock: 3, laboratorio: "Inti" },
  { codigo: "AMOX500", nombre: "Amoxicilina 500mg x12", precio: 35.0, stock: 45, laboratorio: "Vita" },
  { codigo: "OMEP20", nombre: "Omeprazol 20mg x14", precio: 28.9, stock: 4, laboratorio: "Bago" },
];

async function main() {
  for (const u of usuarios) {
    const password_hash = await bcrypt.hash(u.password, 10);
    await supabase.from("usuarios").upsert(
      { username: u.username, password_hash, nombre: u.nombre, rol: u.rol },
      { onConflict: "username" }
    );
    console.log(`usuario sembrado: ${u.username}`);
  }

  for (const p of productos) {
    await supabase.from("productos").upsert(p, { onConflict: "codigo" });
    console.log(`producto sembrado: ${p.codigo}`);
  }

  console.log("Seed completado.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
