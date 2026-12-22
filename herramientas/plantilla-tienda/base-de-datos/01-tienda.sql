-- BASE DE DATOS DE LA TIENDA
-- Se corre UNA vez, en un proyecto NUEVO y vacío de Supabase: SQL Editor → New query → pegar todo → Run.
-- No guarda datos de quienes compran, salvo las opiniones que tú escribas con su permiso: los pedidos llegan por WhatsApp.
-- Los productos se escriben a mano en Table Editor → productos. Las fotos van en Storage → fotos-productos.

begin;

-- 1) Lo nuevo nace cerrado: desde aquí, toda tabla o función nueva queda sin acceso público hasta abrirla a propósito.
alter default privileges revoke execute on functions from public;
alter default privileges in schema public revoke execute on functions from anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;

-- 2) Productos
create table public.productos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (btrim(nombre) <> ''),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  categoria text not null default 'Jabones',
  descripcion text not null default '',
  precio integer not null check (precio > 0),
  existencias integer not null default 0 check (existencias >= 0),
  foto text check (foto !~ '/'),
  foto_2 text check (foto_2 !~ '/'),
  foto_3 text check (foto_3 !~ '/'),
  peso_g integer check (peso_g > 0),
  ingredientes text,
  modo_uso text,
  precauciones text,
  notificacion_sanitaria text,
  orden integer not null default 100,
  publicado boolean not null default false,
  creado timestamptz not null default now()
);
comment on table public.productos is 'Lo que se vende. Solo sale en la página lo que tiene publicado = true.';
comment on column public.productos.slug is 'Nombre para el enlace: minúsculas, sin tildes ni espacios. Ejemplo: jabon-de-avena';
comment on column public.productos.precio is 'Pesos colombianos, sin puntos. Ejemplo: 18000';
comment on column public.productos.foto is 'Solo el nombre del archivo subido a Storage → fotos-productos. Ejemplo: avena.webp';
comment on column public.productos.notificacion_sanitaria is 'Número de la notificación sanitaria (INVIMA). Se muestra en la ficha.';
comment on column public.productos.orden is 'El número más bajo sale primero.';

-- Nadie entra a la tabla desde la página: ni leer ni escribir. RLS sin políticas = cerrada a propósito.
alter table public.productos enable row level security;
revoke all on public.productos from public, anon, authenticated;

-- Opiniones de quienes compraron. Se escriben a mano, solo reales y con permiso de la persona. Salen con publicada = true.
create table public.opiniones (
  id uuid primary key default gen_random_uuid(),
  producto_id uuid not null references public.productos (id) on delete cascade,
  nombre text not null check (btrim(nombre) <> ''),
  estrellas integer not null check (estrellas between 1 and 5),
  texto text not null check (btrim(texto) <> ''),
  publicada boolean not null default false,
  creada timestamptz not null default now()
);
create index on public.opiniones (producto_id);
comment on table public.opiniones is 'Solo opiniones reales y con permiso. En nombre basta el primer nombre.';
alter table public.opiniones enable row level security;
revoke all on public.opiniones from public, anon, authenticated;

-- 3) La única puerta pública: devuelve lo publicado, sin decir cuántas existencias exactas hay (máximo 10 por pedido).
create function public.obtener_tienda()
returns table (slug text, nombre text, categoria text, descripcion text, precio integer, maximo integer,
               foto text, foto_2 text, foto_3 text, peso_g integer, ingredientes text, modo_uso text,
               precauciones text, notificacion_sanitaria text, opiniones jsonb)
language sql stable security definer
set search_path = ''
as $$
  select p.slug, p.nombre, p.categoria, p.descripcion, p.precio, least(p.existencias, 10),
         p.foto, p.foto_2, p.foto_3, p.peso_g, p.ingredientes, p.modo_uso, p.precauciones, p.notificacion_sanitaria,
         coalesce((select jsonb_agg(jsonb_build_object('nombre', o.nombre, 'estrellas', o.estrellas, 'texto', o.texto) order by o.creada desc)
                   from public.opiniones o where o.producto_id = p.id and o.publicada), '[]'::jsonb)
  from public.productos p
  where p.publicado
  order by p.orden, p.nombre
$$;
revoke execute on function public.obtener_tienda() from public, anon, authenticated;
grant execute on function public.obtener_tienda() to anon;  -- abierta a propósito: es el catálogo

-- 4) Carpeta de fotos: cualquiera las ve; subirlas o borrarlas solo se puede desde el panel de Supabase.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos-productos', 'fotos-productos', true, 2097152, array['image/webp', 'image/jpeg', 'image/png']);

commit;
