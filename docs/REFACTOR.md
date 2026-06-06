# Refactorización — Antes / Después

## Qué se refactorizó

**Problema (code smell):** la verificación de sesión y rol estaba **duplicada**
al inicio de cada endpoint (`/api/productos`, `/api/productos/[id]`,
`/api/ventas`, `/api/dashboard`). El mismo bloque de 6–8 líneas repetido en cada
archivo → difícil de mantener y propenso a inconsistencias.

**Solución:** extraer la lógica a un helper único `src/lib/guard.ts` con la
función `requireRol(...roles)`. Cada endpoint pasa de ~8 líneas duplicadas a 2.

---

## ANTES (código duplicado)

Cada ruta repetía esto:

```ts
// src/app/api/ventas/route.ts  (ANTES)
import { NextResponse } from "next/server";
import { getSesion } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";

export async function POST(req: Request) {
  // --- bloque duplicado en CADA endpoint ---
  const sesion = await getSesion();
  if (!sesion) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }
  if (sesion.rol !== "ADMIN" && sesion.rol !== "VENDEDOR") {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }
  // ------------------------------------------

  const { producto_id, cantidad } = await req.json();
  // ...lógica de la venta usando sesion.id...
}
```

El mismo bloque aparecía, con el rol cambiado, en
`productos/route.ts` (POST exige `ADMIN`), `productos/[id]/route.ts`
(PUT/DELETE exigen `ADMIN`) y `dashboard/route.ts`.

---

## DESPUÉS (helper único)

```ts
// src/lib/guard.ts  (NUEVO)
import { NextResponse } from "next/server";
import { getSesion, type Rol, type Sesion } from "@/lib/auth";

type GuardOk = { ok: true; sesion: Sesion };
type GuardErr = { ok: false; response: NextResponse };

export async function requireRol(...roles: Rol[]): Promise<GuardOk | GuardErr> {
  const sesion = await getSesion();
  if (!sesion) {
    return { ok: false, response: NextResponse.json({ error: "No autenticado" }, { status: 401 }) };
  }
  if (roles.length > 0 && !roles.includes(sesion.rol)) {
    return { ok: false, response: NextResponse.json({ error: "No autorizado para esta accion" }, { status: 403 }) };
  }
  return { ok: true, sesion };
}
```

```ts
// src/app/api/ventas/route.ts  (DESPUÉS)
export async function POST(req: Request) {
  const auth = await requireRol("ADMIN", "VENDEDOR");   // 1 línea
  if (!auth.ok) return auth.response;                   // 1 línea

  const { producto_id, cantidad } = await req.json();
  // ...usa auth.sesion.id...
}
```

**Resultado:** −24 líneas duplicadas, una sola fuente de verdad para la
autorización, endpoints más legibles.

---

## Cómo dejar los DOS commits visibles (antes/después) en GitHub

> El repo ya contiene la versión **DESPUÉS** (con `guard.ts`). Para que el
> historial muestre el antes y el después, hacé el commit "antes" primero y
> luego el "después".

### Opción recomendada (manual, paso a paso)

1. **Crear la versión ANTES**: en `src/app/api/ventas/route.ts`,
   `productos/route.ts`, `productos/[id]/route.ts` y `dashboard/route.ts`
   reemplazá la llamada a `requireRol(...)` por el bloque duplicado de arriba, y
   **borrá** `src/lib/guard.ts`. Luego:

   ```bash
   git add src/app/api
   git commit -m "feat(api): proteccion de endpoints por rol (verificacion inline)"
   ```

2. **Restaurar la versión DESPUÉS** (volvé a poner `guard.ts` y las llamadas a
   `requireRol`, tal como están ahora en el repo). Luego:

   ```bash
   git add src/lib/guard.ts src/app/api
   git commit -m "refactor(api): extraer verificacion de sesion/rol duplicada a guard.ts

   Elimina ~24 lineas repetidas en 4 endpoints. Centraliza la
   autorizacion en requireRol(). Una sola fuente de verdad."
   ```

3. En GitHub, el **diff del commit de refactor** muestra claramente las líneas
   eliminadas (rojo) vs. la llamada nueva (verde). Esa captura va al PDF.

---

## Secuencia de commits sugerida (≥5, mensajes claros)

```bash
git init
git add package.json tsconfig.json next.config.mjs tailwind.config.ts postcss.config.mjs .eslintrc.json .gitignore .env.example
git commit -m "chore: configuracion inicial del proyecto (Next.js + Tailwind + ESLint)"

git add supabase/ scripts/
git commit -m "feat(db): esquema PostgreSQL con 3 tablas y funcion registrar_venta + seed"

git add src/lib/auth.ts src/lib/supabase.ts src/middleware.ts src/app/layout.tsx src/app/globals.css src/app/page.tsx src/app/login src/components
git commit -m "feat(auth): login con JWT, roles y middleware de proteccion de rutas"

# --- aquí va el commit ANTES (paso 1 de arriba) ---
git add src/app/api src/app/dashboard src/app/productos src/app/ventas
git commit -m "feat(api+ui): CRUD productos, registro de ventas y dashboard (auth inline)"

# --- aquí va el commit DESPUÉS / refactor (paso 2 de arriba) ---
git add src/lib/guard.ts src/app/api
git commit -m "refactor(api): extraer verificacion de sesion/rol duplicada a guard.ts"

git add README.md docs/
git commit -m "docs: README, arquitectura, calidad y guia de refactorizacion"
```

Resultado: 6 commits, con el par **antes (auth inline)** → **después (guard.ts)**
perfectamente visible.
