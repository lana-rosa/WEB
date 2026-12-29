-- Migración fotos_clientes_privadas (29-dic-2026): fotos de clientes de «Tu amigurumi en 3D» en almacenamiento privado. APLICADA en Supabase con el sí de Jennifer; vacía y sin conectar.
-- Antes de encenderla: cambiar politicas.html el mismo día. Pruebas: bash probar.sh
-- Plazos (texto de Jennifer aprobado por la abogada): 30 días desde la última conversación sin pedido; 90 días desde la entrega; reclamos, lo necesario.
begin;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos-clientes', 'fotos-clientes', false, 4194304, array['image/jpeg']) on conflict (id) do nothing;
-- Nadie sube desde el navegador: solo la función recibir-foto, después de revisar las autorizaciones. Solo la administradora ve;
-- a quien teje se le da un enlace firmado que vence.
create policy "Administradora ve fotos de clientes" on storage.objects for select to authenticated
  using (bucket_id = 'fotos-clientes' and public.fn_rol_actual() = 'administrador'::public.rol_usuario);

create table public.fotos_cliente (
  id uuid primary key default gen_random_uuid(),
  radicado text not null unique,
  ruta text unique,                                   -- queda vacía cuando la foto se borra
  con_menor boolean not null,
  recibida timestamptz not null default now(),
  ultima_conversacion timestamptz not null default now(),
  confirmado boolean not null default false,
  entregada_el timestamptz,                           -- solo si la entrega no está en ordenes_produccion
  reclamo_motivo text, reclamo_revisar date,
  borrar_ya boolean not null default false,           -- lo pidió el cliente
  borrada_el timestamptz, borrada_por text,
  check ((reclamo_motivo is null) = (reclamo_revisar is null)),
  check ((borrada_el is null) = (ruta is not null))
);
create table public.fotos_cliente_ordenes (           -- una foto puede servir para una pareja: dos órdenes
  foto_id uuid not null references public.fotos_cliente(id) on delete cascade,
  orden_id uuid not null references public.ordenes_produccion(id) on delete cascade,
  primary key (foto_id, orden_id)
);
create table public.fotos_autorizaciones (            -- la constancia se conserva sin la foto; retirar un permiso es otra fila
  id uuid primary key default gen_random_uuid(),
  radicado text not null,
  creada timestamptz not null default now(),
  tema text not null check (tema in ('datos','terceros','menores','ia','publicar')),
  respuesta boolean not null,
  version_texto text not null
);
create index on public.fotos_autorizaciones (radicado);
create table public.fotos_cliente_uso (ip_hash text not null, creado timestamptz not null default now());
alter table public.fotos_cliente enable row level security;
alter table public.fotos_cliente_ordenes enable row level security;
alter table public.fotos_autorizaciones enable row level security;
alter table public.fotos_cliente_uso enable row level security;
revoke all on public.fotos_cliente, public.fotos_cliente_ordenes, public.fotos_autorizaciones, public.fotos_cliente_uso from public, anon, authenticated;
grant select on public.fotos_cliente, public.fotos_cliente_ordenes, public.fotos_autorizaciones to authenticated;
grant all on public.fotos_cliente, public.fotos_cliente_ordenes, public.fotos_autorizaciones, public.fotos_cliente_uso to service_role;
create policy "Administradora ve registro de fotos" on public.fotos_cliente for select to authenticated using (public.fn_rol_actual() = 'administrador'::public.rol_usuario);
create policy "Administradora ve órdenes de fotos" on public.fotos_cliente_ordenes for select to authenticated using (public.fn_rol_actual() = 'administrador'::public.rol_usuario);
create policy "Administradora ve autorizaciones" on public.fotos_autorizaciones for select to authenticated using (public.fn_rol_actual() = 'administrador'::public.rol_usuario);

create function public.fn_fotos_autorizacion_fija() returns trigger language plpgsql set search_path = '' as $$
begin raise exception 'La constancia no se cambia: registra una nueva'; end $$;
create trigger fotos_autorizacion_fija before update on public.fotos_autorizaciones for each row execute function public.fn_fotos_autorizacion_fija();

-- Registro y autorizaciones en un solo paso: o quedan todas o ninguna.
create function public.fn_foto_registrar(p_radicado text, p_ruta text, p_version text, p_menor boolean, p_permisos jsonb)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if (p_permisos->>'datos')::boolean is not true or (p_permisos->>'terceros')::boolean is not true then raise exception 'Falta la autorización de datos'; end if;
  if p_menor is null or (p_menor and (p_permisos->>'menores')::boolean is not true) then raise exception 'Falta la autorización del representante'; end if;
  if p_menor and (p_permisos->>'ia')::boolean is true then raise exception 'Las fotos con menores no van a inteligencia artificial'; end if;
  insert into public.fotos_cliente (radicado, ruta, con_menor) values (p_radicado, p_ruta, p_menor);
  insert into public.fotos_autorizaciones (radicado, tema, respuesta, version_texto)
    select p_radicado, key, value::text::boolean, p_version from jsonb_each(p_permisos) where jsonb_typeof(value) = 'boolean';
end $$;

-- Estado y fecha de borrado de cada foto. p_ahora sirve para probar con fechas simuladas.
create function public.fn_fotos_estado(p_ahora timestamptz default now())
returns table (radicado text, ruta text, situacion text, se_borra_el date, vencida boolean)
language sql stable security definer set search_path = '' as $$
  with o as (
    select x.foto_id, count(*) filter (where p.estado <> 'anulada') vivas,
      count(*) filter (where p.estado <> 'anulada' and p.fecha_entrega is null) sin_entregar, max(p.fecha_entrega) filter (where p.estado <> 'anulada') entrega
    from public.fotos_cliente_ordenes x join public.ordenes_produccion p on p.id = x.orden_id group by 1
  ), b as (
    select f.*, (p_ahora at time zone 'America/Bogota')::date hoy, o.vivas = 0 as anulado,
      case when coalesce(o.sin_entregar, 0) = 0 then coalesce(o.entrega, f.entregada_el) end entrega
    from public.fotos_cliente f left join o on o.foto_id = f.id where f.ruta is not null
  ), c as (
    select b.*, case
      when b.borrar_ya then 'La persona pidió borrarla'
      when b.reclamo_motivo is not null then case when b.reclamo_revisar <= b.hoy then 'Reclamo: toca revisarlo' else 'En reclamo' end
      when b.confirmado and coalesce(b.anulado, false) is false then case when b.entrega is null then 'Pedido sin entregar' else 'Pedido entregado' end
      else 'Sin pedido' end sit
    from b
  ), d as (
    select c.*, case c.sit when 'La persona pidió borrarla' then c.hoy
      when 'Pedido entregado' then (c.entrega at time zone 'America/Bogota')::date + 91
      when 'Sin pedido' then (c.ultima_conversacion at time zone 'America/Bogota')::date + 31 end dia from c
  )
  select d.radicado, d.ruta, d.sit, d.dia, coalesce(d.dia <= d.hoy, false) from d order by d.dia nulls last, d.radicado
$$;

create function public.fn_foto_borrada(p_radicado text, p_motivo text) returns void language sql security definer set search_path = '' as $$
  update public.fotos_cliente set ruta = null, borrada_el = now(), borrada_por = p_motivo where radicado = p_radicado and ruta is not null $$;

-- Lo que hace la administradora desde su pantalla.
create function public.fn_foto_admin(p_radicado text, p_accion text, p_ordenes uuid[] default null, p_texto text default null, p_fecha date default null)
returns void language plpgsql security definer set search_path = '' as $$
declare v uuid;
begin
  if public.fn_rol_actual() is distinct from 'administrador'::public.rol_usuario then raise exception 'Solo la administradora'; end if;
  select id into v from public.fotos_cliente where radicado = p_radicado and ruta is not null for update;
  if v is null then raise exception 'No existe o ya se borró'; end if;
  if p_accion = 'conversacion' then update public.fotos_cliente set ultima_conversacion = now() where id = v;
  elsif p_accion = 'confirmar' then
    if coalesce(array_length(p_ordenes, 1), 0) = 0 then raise exception 'Falta la orden'; end if;
    insert into public.fotos_cliente_ordenes select v, unnest(p_ordenes) on conflict do nothing;
    update public.fotos_cliente set confirmado = true, ultima_conversacion = now() where id = v;
  elsif p_accion = 'reclamo' then
    if nullif(trim(p_texto), '') is null or p_fecha is null then raise exception 'Falta el motivo o la fecha de revisión'; end if;
    update public.fotos_cliente set reclamo_motivo = trim(p_texto), reclamo_revisar = p_fecha where id = v;
  elsif p_accion = 'fin-reclamo' then update public.fotos_cliente set reclamo_motivo = null, reclamo_revisar = null where id = v;
  elsif p_accion = 'borrar' then update public.fotos_cliente set borrar_ya = true where id = v;
  else raise exception 'Acción desconocida'; end if;
end $$;

revoke all on function public.fn_fotos_autorizacion_fija(), public.fn_foto_registrar(text,text,text,boolean,jsonb), public.fn_fotos_estado(timestamptz),
  public.fn_foto_borrada(text,text), public.fn_foto_admin(text,text,uuid[],text,date) from public, anon, authenticated;
grant execute on function public.fn_foto_registrar(text,text,text,boolean,jsonb), public.fn_fotos_estado(timestamptz), public.fn_foto_borrada(text,text) to service_role;
grant execute on function public.fn_foto_admin(text,text,uuid[],text,date) to authenticated;
commit;
-- Aparte, cuando se encienda: pg_cron diario que llame a borrar-fotos, primero con {"dry":true} durante unos días.
