# FARMABOL — Sistema de Control de Inventarios y Ventas

Sistema web para **Farmacias Bolivianas Unidas (FARMABOL)** que cubre autenticación con roles, gestión de productos (CRUD), registro de ventas con descuento automático de stock y un dashboard de métricas en tiempo real.

> Proyecto académico — Hito 3 y 4 (Arquitectura, Refactorización, Calidad, Cloud).

---

## 🧱 Stack

| Capa | Tecnología |
|------|-----------|
| Frontend | Next.js 14 (App Router) + React + Tailwind CSS |
| Backend (API) | Next.js Route Handlers (Node) |
| Base de datos | PostgreSQL (Supabase) |
| Autenticación | JWT firmado (`jose`) en cookie httpOnly + `bcryptjs` |
| Calidad | ESLint (`next lint`) |
| Despliegue | Vercel (app) + Supabase (BD) |

---

## 🏛️ Arquitectura

**Estilo: Monolito en capas (Layered Architecture) sobre modelo Cliente–Servidor.**

```
┌─────────────────────────────────────────────┐
│  PRESENTACIÓN  (src/app/*, src/components)   │  React + Tailwind
├─────────────────────────────────────────────┤
│  LÓGICA / NEGOCIO  (src/app/api, src/lib)    │  auth, guard, reglas
├─────────────────────────────────────────────┤
│  DATOS  (Supabase / PostgreSQL)              │  3 tablas + función SQL
└─────────────────────────────────────────────┘
```

**Justificación:** para un sistema de tamaño medio (12 sucursales, un dominio
acotado) el monolito en capas da la mejor relación esfuerzo/beneficio: un solo
despliegue, separación de responsabilidades clara y evidente, y fácil de
mantener. Microservicios añadirían complejidad operativa (varios despliegues,
red entre servicios) sin beneficio real a esta escala.

Detalle completo en [`docs/ARQUITECTURA.md`](docs/ARQUITECTURA.md).

---

## 🗄️ Base de datos (3 tablas)

- **usuarios** — autenticación y roles (`ADMIN`, `VENDEDOR`)
- **productos** — inventario (código, nombre, precio, stock, laboratorio)
- **ventas** — registro de ventas (producto, usuario, cantidad, total, fecha)

El descuento de stock se hace en la función SQL `registrar_venta()` de forma
**atómica** (bloqueo de fila `FOR UPDATE`), evitando ventas con stock negativo.

---

## 🔐 Roles

| Rol | Permisos |
|-----|----------|
| **ADMIN** | Gestión total: CRUD de productos, ventas, dashboard |
| **VENDEDOR** | Solo registrar ventas y consultar stock / dashboard |

Usuarios de prueba (seed):

```
admin    / admin123     (ADMIN)
vendedor / vende123     (VENDEDOR)
```

---

## 🚀 Instalación local

```bash
# 1. Clonar e instalar
git clone <URL-del-repo>
cd farmabol
npm install

# 2. Variables de entorno
cp .env.example .env.local
#   -> rellenar con las claves de tu proyecto Supabase y un JWT_SECRET

# 3. Crear la base de datos
#   En Supabase: SQL Editor -> pegar y ejecutar supabase/schema.sql
#   (crea las 3 tablas, la función registrar_venta y los datos de prueba)

# 4. Levantar
npm run dev        # http://localhost:3000
```

Seed alternativo por Node (opcional): `npm run seed`.

---

## ☁️ Despliegue (Vercel + Supabase) — paso a paso

### 1. Base de datos en Supabase
1. Crear cuenta en [supabase.com](https://supabase.com) → **New project**.
2. Esperar el aprovisionamiento de la BD.
3. **SQL Editor** → pegar el contenido de `supabase/schema.sql` → **Run**.
4. **Project Settings → API**: copiar
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` (secret) → `SUPABASE_SERVICE_ROLE_KEY`

### 2. Subir el código a GitHub
```bash
git remote add origin https://github.com/<usuario>/farmabol.git
git push -u origin main
```

### 3. Desplegar en Vercel
1. Crear cuenta en [vercel.com](https://vercel.com) con tu GitHub.
2. **Add New → Project** → importar el repo `farmabol`.
3. En **Environment Variables** agregar las 4 variables del `.env.example`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `JWT_SECRET` (cadena aleatoria larga, mín. 32 caracteres)
4. **Deploy**. Vercel detecta Next.js automáticamente.
5. Cada `git push` a `main` vuelve a desplegar solo. ✅

---

## 🔍 Calidad — análisis estático

```bash
npm run lint
```

Herramienta: **ESLint** (config `next/core-web-vitals` + reglas extra:
`eqeqeq`, `prefer-const`, `no-console`, `no-unused-vars`). Métricas y captura
en [`docs/CALIDAD.md`](docs/CALIDAD.md).

---

## ♻️ Refactorización (commits antes / después)

El historial incluye dos commits que evidencian una refactorización real:
eliminación de la **duplicación de la verificación de sesión/rol** que estaba
repetida en cada endpoint, extraída al helper único `src/lib/guard.ts`.

Ver [`docs/REFACTOR.md`](docs/REFACTOR.md) para el antes/después y los hashes
de commit.

---

## 📁 Estructura

```
farmabol/
├── supabase/schema.sql        # 3 tablas + función registrar_venta + seed
├── scripts/seed.mjs           # seed alternativo por Node
├── docs/                      # ARQUITECTURA, REFACTOR, CALIDAD
└── src/
    ├── middleware.ts          # protección de rutas privadas
    ├── lib/                   # supabase, auth (JWT), guard (autorización)
    ├── components/Navbar.tsx
    └── app/
        ├── login/             # autenticación
        ├── dashboard/         # métricas en tiempo real
        ├── productos/         # CRUD (solo ADMIN)
        ├── ventas/            # registro de ventas
        └── api/               # endpoints REST
```

---

## 📜 Scripts

| Comando | Acción |
|---------|--------|
| `npm run dev` | Desarrollo local |
| `npm run build` | Build de producción |
| `npm run start` | Servir build |
| `npm run lint` | Análisis estático (ESLint) |
| `npm run seed` | Sembrar datos vía Node |
