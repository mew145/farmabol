-- =====================================================================
-- FARMABOL - Esquema de base de datos (PostgreSQL / Supabase)
-- Sistema de control de inventarios y ventas
-- 3 tablas: usuarios, productos, ventas
-- =====================================================================

-- Limpieza (orden por dependencias FK)
drop table if exists ventas cascade;
drop table if exists productos cascade;
drop table if exists usuarios cascade;

-- ---------------------------------------------------------------------
-- Tabla: usuarios  (autenticacion + roles)
-- ---------------------------------------------------------------------
create table usuarios (
  id            bigint generated always as identity primary key,
  username      varchar(50) unique not null,
  password_hash text not null,
  nombre        varchar(120) not null,
  rol           varchar(20) not null check (rol in ('ADMIN', 'VENDEDOR')),
  creado_en     timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Tabla: productos  (inventario)
-- ---------------------------------------------------------------------
create table productos (
  id           bigint generated always as identity primary key,
  codigo       varchar(40) unique not null,
  nombre       varchar(160) not null,
  precio       numeric(10,2) not null check (precio >= 0),
  stock        integer not null default 0 check (stock >= 0),
  laboratorio  varchar(120) not null,
  creado_en    timestamptz not null default now()
);

create index idx_productos_stock on productos (stock);

-- ---------------------------------------------------------------------
-- Tabla: ventas  (registro de ventas)
-- ---------------------------------------------------------------------
create table ventas (
  id           bigint generated always as identity primary key,
  producto_id  bigint not null references productos(id) on delete restrict,
  usuario_id   bigint not null references usuarios(id) on delete restrict,
  cantidad     integer not null check (cantidad > 0),
  total        numeric(10,2) not null check (total >= 0),
  fecha        timestamptz not null default now()
);

create index idx_ventas_fecha on ventas (fecha);

-- ---------------------------------------------------------------------
-- Funcion transaccional: registrar venta y descontar stock atomico
-- Evita condiciones de carrera (stock no puede quedar negativo).
-- ---------------------------------------------------------------------
create or replace function registrar_venta(
  p_producto_id bigint,
  p_usuario_id  bigint,
  p_cantidad    integer
)
returns ventas
language plpgsql
as $$
declare
  v_precio numeric(10,2);
  v_stock  integer;
  v_total  numeric(10,2);
  v_venta  ventas;
begin
  -- Bloquea la fila del producto durante la transaccion
  select precio, stock into v_precio, v_stock
  from productos
  where id = p_producto_id
  for update;

  if not found then
    raise exception 'Producto % no existe', p_producto_id;
  end if;

  if v_stock < p_cantidad then
    raise exception 'Stock insuficiente (disponible: %, solicitado: %)', v_stock, p_cantidad;
  end if;

  v_total := v_precio * p_cantidad;

  update productos
  set stock = stock - p_cantidad
  where id = p_producto_id;

  insert into ventas (producto_id, usuario_id, cantidad, total)
  values (p_producto_id, p_usuario_id, p_cantidad, v_total)
  returning * into v_venta;

  return v_venta;
end;
$$;

-- =====================================================================
-- SEED - datos iniciales
-- Usuarios: contrasenas hasheadas con bcrypt.
--   admin    / admin123
--   vendedor / vende123
-- (Los hashes se generan con scripts/seed.mjs; estos son validos.)
-- =====================================================================
insert into usuarios (username, password_hash, nombre, rol) values
  ('admin',    '$2a$10$ruSj0w6o6l2OrAZ80swtCuGoKd3UPPHF.O/eGevhnwRDbUPoAdybq', 'Administrador General', 'ADMIN'),
  ('vendedor', '$2a$10$m2wVhNUCNcoMeEmr8GipdecNEzJjEHtuOcZY.wXkBTLLrGDlUVRBu', 'Vendedor Sucursal 1',  'VENDEDOR');

insert into productos (codigo, nombre, precio, stock, laboratorio) values
  ('PARA500',  'Paracetamol 500mg x10',     12.50, 120, 'Bago'),
  ('IBUP400',  'Ibuprofeno 400mg x10',      18.00,  3,  'Inti'),
  ('AMOX500',  'Amoxicilina 500mg x12',     35.00,  45, 'Vita'),
  ('OMEP20',   'Omeprazol 20mg x14',        28.90,  4,  'Bago'),
  ('LORA10',   'Loratadina 10mg x10',       15.75,  60, 'Inti'),
  ('VITC1000', 'Vitamina C 1000mg x30',     42.00,  2,  'Bayer'),
  ('SUERO',    'Suero Fisiologico 500ml',    9.50, 200, 'Braun'),
  ('ALCOHOL',  'Alcohol en gel 250ml',      11.00,  8,  'Generico');
