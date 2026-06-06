# Arquitectura — FARMABOL

## Estilo arquitectónico elegido

**Monolito en capas (Layered / N-Tier) sobre un modelo Cliente–Servidor.**

### Diagrama lógico

```
                 NAVEGADOR (Cliente)
                         │  HTTPS
                         ▼
┌────────────────────────────────────────────────┐
│ CAPA DE PRESENTACIÓN                             │
│ src/app/(login|dashboard|productos|ventas)       │
│ src/components/Navbar.tsx                         │
│ React Server/Client Components + Tailwind         │
└───────────────────────┬──────────────────────────┘
                         │ fetch() /api/*
                         ▼
┌────────────────────────────────────────────────┐
│ CAPA DE LÓGICA / NEGOCIO                          │
│ src/app/api/**   (Route Handlers REST)            │
│ src/lib/auth.ts  (sesión JWT)                     │
│ src/lib/guard.ts (autorización por rol)           │
│ src/middleware.ts (protección de rutas)           │
└───────────────────────┬──────────────────────────┘
                         │ supabase-js
                         ▼
┌────────────────────────────────────────────────┐
│ CAPA DE DATOS                                     │
│ PostgreSQL (Supabase)                             │
│ Tablas: usuarios, productos, ventas               │
│ Función: registrar_venta() (transacción atómica)  │
└────────────────────────────────────────────────┘
```

## Mapeo capa ↔ código

| Capa | Responsabilidad | Archivos |
|------|-----------------|----------|
| Presentación | UI, formularios, render | `src/app/**/page.tsx`, `*Client.tsx`, `src/components/*` |
| Negocio | Reglas, auth, autorización, validación | `src/app/api/**`, `src/lib/auth.ts`, `src/lib/guard.ts`, `src/middleware.ts` |
| Datos | Persistencia, integridad, transacciones | `supabase/schema.sql`, `src/lib/supabase.ts` |

## Justificación

1. **Escala adecuada.** 12 sucursales y un dominio único (inventario+ventas) no
   justifican microservicios. El monolito en capas evita el costo operativo de
   múltiples despliegues y comunicación de red entre servicios.
2. **Separación de responsabilidades evidente.** Cada capa tiene una carpeta
   clara; la presentación nunca habla directo con la BD, siempre pasa por la
   capa de negocio (API).
3. **Un solo despliegue.** Next.js empaqueta frontend + API juntos → deploy
   simple en Vercel, ideal para el alcance del proyecto.
4. **Mantenibilidad.** La autorización está centralizada (`guard.ts`), no
   dispersa; las reglas de stock viven en una función SQL única.

## Decisiones de diseño clave

- **Sesión con JWT en cookie httpOnly:** evita exponer el token a JavaScript del
  cliente (mitiga XSS). El `middleware.ts` valida la sesión en el edge antes de
  servir rutas privadas.
- **Descuento de stock en la BD (`registrar_venta`)**: la operación leer-stock →
  validar → descontar → registrar venta es **atómica** con `FOR UPDATE`. Si se
  hiciera en la capa de aplicación habría condición de carrera entre cajas
  vendiendo el mismo producto.
- **`service_role` solo en servidor:** la clave con permisos totales nunca llega
  al navegador; las API routes son la única frontera hacia la BD.

## Flujo de una venta (extremo a extremo)

1. Vendedor selecciona producto y cantidad → `VentasClient.tsx`.
2. `POST /api/ventas` → `guard.requireRol("ADMIN","VENDEDOR")` valida sesión.
3. La API llama `rpc("registrar_venta", ...)`.
4. PostgreSQL bloquea la fila, valida stock, descuenta e inserta la venta.
5. El dashboard (refresco cada 10 s) refleja el nuevo total del día y el stock.
