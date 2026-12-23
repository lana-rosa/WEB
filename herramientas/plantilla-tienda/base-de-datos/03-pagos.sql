-- PAGO EN LÍNEA (opcional). Se corre UNA vez, después de 01-tienda.sql: SQL Editor → New query → pegar todo → Run.
-- Desde aquí la base SÍ guarda datos de quienes compran. Antes de cobrar de verdad, las políticas deben decirlo y estar revisadas.
-- Nadie entra a estas tablas desde la página: solo la función «pagos» (Edge Functions), con la llave secreta del servidor.

begin;

create type public.estado_pago as enum ('pendiente', 'pagado', 'rechazado', 'anulado');
create type public.estado_entrega as enum ('por preparar', 'enviado', 'entregado', 'cancelado');

create table public.pedidos (
  id uuid primary key default gen_random_uuid(),
  numero bigint generated always as identity unique,
  referencia text not null unique default 'pendiente-' || gen_random_uuid(),
  pago public.estado_pago not null default 'pendiente',
  entrega public.estado_entrega not null default 'por preparar',
  guia text,
  nota text,
  alerta text,
  nombre text not null,
  correo text not null,
  celular text not null,
  recoge boolean not null,
  zona text not null,
  ciudad text,
  direccion text,
  indicaciones text,
  es_regalo boolean not null default false,
  mensaje_regalo text,
  subtotal integer not null check (subtotal > 0),
  envio integer not null check (envio >= 0),
  total integer not null,
  es_prueba boolean not null,
  descontado boolean not null default false,
  politicas_version text,
  acepto_politicas timestamptz not null default now(),
  wompi_id text,
  medio_pago text,
  creado timestamptz not null default now(),
  pagado_el timestamptz,
  check (total = subtotal + envio),
  check (recoge or (ciudad is not null and direccion is not null))
);
create index on public.pedidos (creado);
comment on table public.pedidos is 'Pedidos con pago en línea. La columna pago la cambia Wompi: no la cambies a mano. Tú cambias entrega, guia y nota.';
comment on column public.pedidos.alerta is 'Si dice algo, revisa ese pedido antes de despachar.';
comment on column public.pedidos.es_prueba is 'true = se hizo con las llaves de prueba de Wompi. No es plata de verdad.';

create table public.pedido_productos (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid not null references public.pedidos (id) on delete cascade,
  producto_id uuid references public.productos (id) on delete set null,
  nombre text not null,
  precio integer not null,
  cantidad integer not null check (cantidad > 0)
);
create index on public.pedido_productos (pedido_id);
create index on public.pedido_productos (producto_id);

alter table public.pedidos enable row level security;
alter table public.pedido_productos enable row level security;
revoke all on public.pedidos, public.pedido_productos from public, anon, authenticated;

-- Lo que hay que preparar, en una sola lista. Se abre en Table Editor → por_preparar.
create view public.por_preparar with (security_invoker = true) as
select p.numero, p.pagado_el, p.alerta, p.nombre, p.celular, p.zona, p.ciudad, p.direccion, p.indicaciones,
       (select string_agg(l.cantidad || ' × ' || l.nombre, ', ' order by l.nombre) from public.pedido_productos l where l.pedido_id = p.id) as productos,
       p.es_regalo, p.mensaje_regalo, p.total, p.correo
from public.pedidos p
where p.pago = 'pagado' and p.entrega = 'por preparar' and not p.es_prueba;
revoke all on public.por_preparar from public, anon, authenticated;

-- Crea el pedido con los precios de la base. La función «pagos» manda el valor del envío; del navegador solo se usan productos y cantidades.
create function public.crear_pedido(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid; v_numero bigint; v_ref text; v_sub bigint; v_envio integer := (p->>'envio')::integer; v_falta text; v_n integer;
begin
  -- Los datos de quien no terminó de pagar no se guardan más de 30 días
  delete from public.pedidos where pago in ('pendiente', 'rechazado') and creado < now() - interval '30 days';
  -- Freno para que nadie llene la base de pedidos falsos
  if (select count(*) from public.pedidos where creado > now() - interval '1 hour' and pago <> 'pagado' and lower(correo) = lower(p->>'correo')) >= 8
     or (select count(*) from public.pedidos where creado > now() - interval '1 hour' and pago <> 'pagado') >= 300 then
    return jsonb_build_object('error', 'Hay demasiados intentos. Espera un rato o escríbenos por WhatsApp.');
  end if;

  select count(*) into v_n from jsonb_to_recordset(p->'productos') as i(slug text, cantidad integer);
  select string_agg(coalesce(pr.nombre, 'un producto que ya no está'), ', ') into v_falta
  from jsonb_to_recordset(p->'productos') as i(slug text, cantidad integer)
  left join public.productos pr on pr.slug = i.slug and pr.publicado
  where pr.id is null or i.cantidad is null or i.cantidad < 1 or i.cantidad > least(pr.existencias, 10);
  if v_n = 0 or v_falta is not null then
    return jsonb_build_object('error', 'Ya no hay suficientes: ' || coalesce(v_falta, 'el carrito está vacío') || '. Recarga la página para ver lo disponible.');
  end if;
  select sum(pr.precio::bigint * i.cantidad) into v_sub
  from jsonb_to_recordset(p->'productos') as i(slug text, cantidad integer) join public.productos pr on pr.slug = i.slug;
  if v_sub + v_envio is distinct from (p->>'total_visto')::bigint then
    return jsonb_build_object('error', 'Un precio cambió mientras comprabas. Recarga la página y revisa el total.');
  end if;
  if v_sub + v_envio < 1500 then
    return jsonb_build_object('error', 'El pago en línea es desde $1.500.');
  end if;

  insert into public.pedidos (nombre, correo, celular, recoge, zona, ciudad, direccion, indicaciones, es_regalo, mensaje_regalo,
                              subtotal, envio, total, es_prueba, politicas_version)
  values (p->>'nombre', p->>'correo', p->>'celular', (p->>'recoge')::boolean, p->>'zona', nullif(p->>'ciudad', ''), nullif(p->>'direccion', ''),
          nullif(p->>'indicaciones', ''), coalesce((p->>'es_regalo')::boolean, false), nullif(p->>'mensaje_regalo', ''),
          v_sub, v_envio, v_sub + v_envio, (p->>'es_prueba')::boolean, nullif(p->>'politicas_version', ''))
  returning id, numero into v_id, v_numero;
  -- La parte al azar evita que alguien consulte pedidos ajenos cambiando el número
  v_ref := 'P' || v_numero || '-' || left(replace(gen_random_uuid()::text, '-', ''), 20);
  update public.pedidos set referencia = v_ref where id = v_id;
  insert into public.pedido_productos (pedido_id, producto_id, nombre, precio, cantidad)
  select v_id, pr.id, pr.nombre, pr.precio, i.cantidad
  from jsonb_to_recordset(p->'productos') as i(slug text, cantidad integer) join public.productos pr on pr.slug = i.slug;
  return jsonb_build_object('referencia', v_ref, 'numero', v_numero, 'total', v_sub + v_envio);
end $$;

-- Anota lo que dice Wompi. Se puede repetir sin descontar dos veces.
create function public.registrar_pago(p_referencia text, p_wompi_id text, p_estado text, p_centavos bigint, p_moneda text, p_medio text, p_prueba boolean)
returns text language plpgsql security definer set search_path = '' as $$
declare v public.pedidos; v_l record; v_corto text := '';
begin
  select * into v from public.pedidos where referencia = p_referencia for update;
  if not found then return 'no es un pedido de la página'; end if;
  if p_prueba <> v.es_prueba then return 'el ambiente no coincide'; end if;
  if p_centavos <> v.total::bigint * 100 or p_moneda <> 'COP' then
    update public.pedidos set alerta = concat_ws(' · ', alerta, 'Wompi avisó un valor distinto (' || p_centavos / 100 || '). Revísalo en Wompi: ' || p_wompi_id) where id = v.id;
    return 'el valor no coincide';
  end if;

  if p_estado = 'APPROVED' then
    if v.pago = 'pagado' or v.pago = 'anulado' then
      if v.wompi_id is distinct from p_wompi_id then
        update public.pedidos set alerta = concat_ws(' · ', alerta, 'Llegó otro pago para este pedido. Revísalo en Wompi: ' || p_wompi_id) where id = v.id;
        return 'otro pago';
      end if;
      return 'ya estaba';
    end if;
    if not v.es_prueba then
      for v_l in select l.nombre, l.cantidad, pr.id, pr.existencias from public.pedido_productos l
                 join public.productos pr on pr.id = l.producto_id where l.pedido_id = v.id order by pr.id for update of pr loop
        if v_l.existencias < v_l.cantidad then v_corto := concat_ws(', ', nullif(v_corto, ''), v_l.nombre); end if;
        update public.productos set existencias = greatest(existencias - v_l.cantidad, 0) where id = v_l.id;
      end loop;
    end if;
    update public.pedidos set pago = 'pagado', pagado_el = now(), wompi_id = p_wompi_id, medio_pago = p_medio, descontado = not es_prueba,
      alerta = concat_ws(' · ', alerta, case when v_corto <> '' then 'No alcanzaron las existencias de: ' || v_corto end)
      where id = v.id;
    update public.pedidos set alerta = null where id = v.id and alerta = '';
    return 'pagado';
  elsif p_estado = 'VOIDED' then
    if v.pago = 'anulado' or v.wompi_id is distinct from p_wompi_id then return 'sin cambios'; end if;
    -- Las existencias no se devuelven solas: el producto pudo haber salido ya
    update public.pedidos set pago = 'anulado', alerta = concat_ws(' · ', alerta, 'Pago anulado. Si el producto no salió, suma otra vez las existencias.') where id = v.id;
    return 'anulado';
  elsif p_estado in ('DECLINED', 'ERROR') and v.pago = 'pendiente' then
    update public.pedidos set pago = 'rechazado', wompi_id = p_wompi_id, medio_pago = p_medio where id = v.id;
    return 'rechazado';
  end if;
  return 'sin cambios';
end $$;

-- Para la página de gracias: sin nombre, dirección ni ningún dato personal
create function public.consultar_pedido(p_referencia text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('numero', numero, 'pago', pago, 'total', total, 'recoge', recoge, 'prueba', es_prueba) from public.pedidos where referencia = p_referencia
$$;

-- Borra cada noche los datos de quien no terminó de pagar. Si el programador de tareas no está disponible, el borrado se hace al entrar el siguiente pedido.
do $$
begin
  create extension if not exists pg_cron;
  perform cron.schedule('borrar-pedidos-sin-pagar', '20 8 * * *', $c$delete from public.pedidos where pago in ('pendiente', 'rechazado') and creado < now() - interval '30 days'$c$);
exception when others then
  raise notice 'Sin borrado diario automático: %', sqlerrm;
end $$;

revoke execute on function public.crear_pedido(jsonb), public.consultar_pedido(text),
  public.registrar_pago(text, text, text, bigint, text, text, boolean) from public, anon, authenticated;
grant execute on function public.crear_pedido(jsonb), public.consultar_pedido(text),
  public.registrar_pago(text, text, text, bigint, text, text, boolean) to service_role;

commit;
