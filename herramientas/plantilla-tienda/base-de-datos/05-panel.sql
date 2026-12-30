-- PANEL DE LA DUEÑA (opcional). Se corre después de 01-tienda.sql: SQL Editor → New query → pegar todo → Run.
-- Se puede correr sobre una tienda con productos y pedidos, y más de una vez: no borra ni cambia nada de lo que hay.
-- Las tablas siguen cerradas. El panel solo entra por las funciones panel_…, y cada una revisa quién llama.

begin;

-- 1) Quién puede entrar. Tener cuenta no basta: hay que estar en esta lista, que solo se cambia desde Supabase.
create table if not exists public.administradoras (
  id uuid primary key references auth.users (id) on delete cascade,
  creada timestamptz not null default now()
);
comment on table public.administradoras is 'Cuentas que pueden usar el panel. Solo se cambia desde Supabase (SQL Editor).';
alter table public.administradoras enable row level security;
revoke all on public.administradoras from public, anon, authenticated;

-- Está en la lista Y entró con los dos pasos (contraseña y código del celular)
create or replace function public.es_administradora() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select auth.jwt()) ->> 'aal', '') = 'aal2'
     and exists (select 1 from public.administradoras a where a.id = (select auth.uid()))
$$;

-- Le dice a quien acaba de poner la contraseña si está en la lista, para seguir con el código o no
create or replace function public.panel_quien() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('administradora', exists (select 1 from public.administradoras a where a.id = (select auth.uid())))
$$;

create or replace function public.panel_exigir() returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.es_administradora() then raise exception 'Esta cuenta no tiene permiso.' using errcode = '42501'; end if;
end $$;

-- 2) Productos
create or replace function public.panel_productos() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.panel_exigir();
  return (select coalesce(jsonb_agg(to_jsonb(p) order by p.orden, p.nombre), '[]'::jsonb) from public.productos p);
end $$;

-- Cambia un producto (id) o crea uno (nuevo = un id que pone la página, para que repetir el envío no lo cree dos veces).
-- Lo que no venga en p se queda como estaba.
-- Las existencias solo cambian si nadie las movió mientras ella editaba: así una venta no se pierde.
create or replace function public.panel_guardar_producto(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v public.productos; antes public.productos; v_base text; n integer := 1; v_sobran jsonb;
begin
  perform public.panel_exigir();
  select * into antes from public.productos where id = coalesce(p ->> 'id', p ->> 'nuevo')::uuid for update;
  if antes.id is not null then
    v := antes;
    if p ? 'existencias' and (p ->> 'existencias')::integer is distinct from antes.existencias
       and (p ->> 'existencias_vistas')::integer is distinct from antes.existencias then
      raise exception 'Mientras editabas cambiaron las existencias: ahora hay %. Revisa el número y guarda otra vez.', antes.existencias
        using errcode = 'P0001', detail = antes.existencias::text;
    end if;
  elsif p ? 'id' then
    raise exception 'Ese producto ya no existe. Recarga la lista.';
  else
    v.id := coalesce((p ->> 'nuevo')::uuid, gen_random_uuid()); v.categoria := 'Jabones'; v.descripcion := ''; v.existencias := 0;
    v.orden := 100; v.publicado := false; v.creado := now();
  end if;

  if p ? 'nombre' then v.nombre := btrim(p ->> 'nombre'); end if;
  if p ? 'categoria' then v.categoria := btrim(p ->> 'categoria'); end if;
  if p ? 'descripcion' then v.descripcion := btrim(coalesce(p ->> 'descripcion', '')); end if;
  if p ? 'precio' then v.precio := (p ->> 'precio')::integer; end if;
  if p ? 'existencias' then v.existencias := (p ->> 'existencias')::integer; end if;
  if p ? 'foto' then v.foto := nullif(p ->> 'foto', ''); end if;
  if p ? 'foto_2' then v.foto_2 := nullif(p ->> 'foto_2', ''); end if;
  if p ? 'foto_3' then v.foto_3 := nullif(p ->> 'foto_3', ''); end if;
  if p ? 'peso_g' then v.peso_g := (nullif(p ->> 'peso_g', ''))::integer; end if;
  if p ? 'ingredientes' then v.ingredientes := nullif(btrim(p ->> 'ingredientes'), ''); end if;
  if p ? 'modo_uso' then v.modo_uso := nullif(btrim(p ->> 'modo_uso'), ''); end if;
  if p ? 'precauciones' then v.precauciones := nullif(btrim(p ->> 'precauciones'), ''); end if;
  if p ? 'notificacion_sanitaria' then v.notificacion_sanitaria := nullif(btrim(p ->> 'notificacion_sanitaria'), ''); end if;
  if p ? 'orden' then v.orden := (p ->> 'orden')::integer; end if;
  if p ? 'publicado' then v.publicado := (p ->> 'publicado')::boolean; end if;

  if coalesce(v.nombre, '') = '' then raise exception 'Escribe el nombre del producto.'; end if;
  if coalesce(v.categoria, '') = '' then raise exception 'Escribe la categoría.'; end if;
  if v.precio is null or v.precio <= 0 then raise exception 'Escribe el precio.'; end if;
  if v.existencias is null or v.existencias < 0 then raise exception 'Las existencias no pueden ser menos de cero.'; end if;
  if v.peso_g <= 0 then raise exception 'El peso debe ser mayor que cero, o déjalo vacío.'; end if;

  if antes.id is null then
    -- El enlace sale del nombre y después no cambia, para no dañar los enlaces ya compartidos
    v_base := btrim(regexp_replace(translate(lower(v.nombre), 'áàäâãéèëêíìïîóòöôõúùüûñç', 'aaaaaeeeeiiiiooooouuuunc'), '[^a-z0-9]+', '-', 'g'), '-');
    if v_base = '' then v_base := 'producto'; end if;
    perform pg_advisory_xact_lock(hashtext('panel_slug'));
    v.slug := v_base;
    while exists (select 1 from public.productos where slug = v.slug) loop n := n + 1; v.slug := v_base || '-' || n; end loop;
    insert into public.productos (id, nombre, slug, categoria, descripcion, precio, existencias, foto, foto_2, foto_3, peso_g, ingredientes, modo_uso,
                                  precauciones, notificacion_sanitaria, orden, publicado)
    values (v.id, v.nombre, v.slug, v.categoria, v.descripcion, v.precio, v.existencias, v.foto, v.foto_2, v.foto_3, v.peso_g, v.ingredientes, v.modo_uso,
            v.precauciones, v.notificacion_sanitaria, v.orden, v.publicado);
  else
    update public.productos set nombre = v.nombre, categoria = v.categoria, descripcion = v.descripcion, precio = v.precio, existencias = v.existencias,
      foto = v.foto, foto_2 = v.foto_2, foto_3 = v.foto_3, peso_g = v.peso_g, ingredientes = v.ingredientes, modo_uso = v.modo_uso,
      precauciones = v.precauciones, notificacion_sanitaria = v.notificacion_sanitaria, orden = v.orden, publicado = v.publicado
    where id = v.id;
  end if;
  -- Fotos que este producto dejó y que ningún otro usa: la página las borra después
  select coalesce(jsonb_agg(f), '[]'::jsonb) into v_sobran from unnest(array[antes.foto, antes.foto_2, antes.foto_3]) f
  where f is not null and not exists (select 1 from public.productos x where f in (x.foto, x.foto_2, x.foto_3));
  return to_jsonb(v) || jsonb_build_object('fotos_sobrantes', v_sobran);
end $$;

-- 3) Fotos: todos las ven en la tienda; solo la administradora las sube, cambia, lista o borra.
drop policy if exists "panel: la administradora maneja las fotos" on storage.objects;
drop policy if exists "panel: nadie más maneja las fotos" on storage.objects;
drop policy if exists "panel: sin cuenta no se manejan las fotos" on storage.objects;
create policy "panel: la administradora maneja las fotos" on storage.objects for all to authenticated
  using (bucket_id = 'fotos-productos' and (select public.es_administradora()))
  with check (bucket_id = 'fotos-productos' and (select public.es_administradora()));
-- Estas dos mandan aunque alguna vez se haya abierto la carpeta con otro permiso
create policy "panel: nadie más maneja las fotos" on storage.objects as restrictive for all to authenticated
  using (bucket_id <> 'fotos-productos' or (select public.es_administradora()))
  with check (bucket_id <> 'fotos-productos' or (select public.es_administradora()));
create policy "panel: sin cuenta no se manejan las fotos" on storage.objects as restrictive for all to anon
  using (bucket_id <> 'fotos-productos') with check (bucket_id <> 'fotos-productos');

-- 4) Permisos: cerradas al público. Con cuenta se pueden llamar, y cada una revisa la lista y los dos pasos.
revoke execute on function public.es_administradora(), public.panel_quien(), public.panel_exigir(), public.panel_productos(),
  public.panel_guardar_producto(jsonb) from public, anon, authenticated;
grant execute on function public.es_administradora(), public.panel_quien(), public.panel_productos(),
  public.panel_guardar_producto(jsonb) to authenticated;

commit;
