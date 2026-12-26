-- Migración 51 · Encuesta después de la entrega (encargo E36). APLICADA el 26-dic-2026 con el sí de Jennifer, apagada.
-- Nace APAGADA (crm_encuesta_config.activa = false): aunque se aplique, no sale ningún correo hasta correr migracion-52.
--
-- «Entregado» = último paso a estado 'entregado' en pedidos_canal_historial (lo escribe solo el ERP al entregar o cobrar el saldo).
-- Los pedidos anteriores al 19-oct-2026 no tienen ese registro y por eso nunca reciben encuesta.
-- Envíos: el ERP marca «entregado» al despachar, así que a los que viajan se les suman unos días de camino (dias_camino).
-- anon ejecuta UNA sola función: encuesta_posventa(), que no hace nada sin un código válido.

create table public.crm_encuesta_config (
  id boolean primary key default true check (id),
  activa boolean not null default false,
  desde timestamptz,                              -- solo pedidos entregados a partir de este momento
  dias int not null default 5 check (dias between 0 and 60),
  dias_camino int not null default 3 check (dias_camino between 0 and 30),
  dias_vence int not null default 30 check (dias_vence between 1 and 180)
);
insert into public.crm_encuesta_config default values;

create table public.crm_encuestas (
  id uuid primary key default gen_random_uuid(),
  clave text not null unique,                     -- 'web:<id>', 'crm:<id>' o 'ped:<id>': un solo envío por pedido
  pedido_id uuid not null references public.pedidos_canal_venta(id) on delete cascade,
  codigo text not null unique default encode(extensions.gen_random_bytes(24), 'hex'),
  correo text not null,
  producto text not null check (producto in ('amigurumi', 'pedido')),
  entregado_at timestamptz not null,
  enviada_at timestamptz not null default now(),
  vence_at timestamptz not null,
  respondida_at timestamptz,
  felicidad smallint check (felicidad between 1 and 5),
  atencion text check (atencion in ('excelente', 'buena', 'regular', 'mala')),
  a_tiempo text check (a_tiempo in ('si', 'no')),
  mejorar text check (length(mejorar) <= 1000)
);
create index crm_encuestas_pedido on public.crm_encuestas (pedido_id);
create index crm_encuestas_correo on public.crm_encuestas (correo, enviada_at);

create table public.crm_encuestas_bajas (
  correo text primary key check (correo = lower(correo)),
  creada_at timestamptz not null default now()
);

alter table public.crm_encuesta_config enable row level security;
alter table public.crm_encuestas enable row level security;
alter table public.crm_encuestas_bajas enable row level security;
revoke all on public.crm_encuesta_config, public.crm_encuestas, public.crm_encuestas_bajas from public, anon, authenticated;
grant select on public.crm_encuesta_config, public.crm_encuestas, public.crm_encuestas_bajas to authenticated;
create policy crm_encuesta_config_admin on public.crm_encuesta_config for select to authenticated using (coalesce((select public.fn_rol_actual())::text, '') = 'administrador');
create policy crm_encuestas_admin on public.crm_encuestas for select to authenticated using (coalesce((select public.fn_rol_actual())::text, '') = 'administrador');
create policy crm_encuestas_bajas_admin on public.crm_encuestas_bajas for select to authenticated using (coalesce((select public.fn_rol_actual())::text, '') = 'administrador');

-- Pedidos a los que hoy les toca encuesta (un renglón por compra, aunque la compra tenga varios pedidos en el ERP).
create function public.fn_encuesta_candidatos()
returns table (clave text, pedido_id uuid, correo text, nombre text, producto text, entregado_at timestamptz)
language sql stable security definer set search_path = public as $$
  with cfg as (select * from crm_encuesta_config),
  ped as (
    select p.id, p.estado::text estado, p.inventario_item_id, p.descripcion_producto,
           case when w.id is not null then 'web:' || w.id when p.referencia_crm_id is not null then 'crm:' || p.referencia_crm_id else 'ped:' || p.id end clave,
           lower(trim(coalesce(nullif(trim(w.correo), ''), t.email, ''))) correo,
           coalesce(nullif(trim(w.nombre), ''), nullif(trim(t.primer_nombre), ''), t.nombre_completo, '') nombre,
           (p.tipo_entrega in ('nacional', 'envio') or (p.tipo_entrega is null and w.id is not null and coalesce(w.ciudad, '') <> 'Recoger en tienda')) viaja,
           coalesce(w.es_prueba, false) or coalesce(w.es_digital, false) excluido,
           (select max(h.created_at) from pedidos_canal_historial h where h.pedido_id = p.id and h.estado = 'entregado') entregado_at
      from pedidos_canal_venta p
      left join terceros t on t.id = p.tercero_id
      left join lateral (select x.* from pedidos_web x where p.id = any(x.erp_pedidos) limit 1) w on true
  ), it as (
    select ped.id, exists (
      select 1 from inventario_items i
       where i.id in (select ped.inventario_item_id union select l.inventario_item_id from pedidos_canal_lineas l where l.pedido_id = ped.id)
         and (i.tipo::text = 'merceria' or coalesce(i.categoria_web, 'Amigurumis') not in ('Amigurumis', 'Peluches')))
      or coalesce(ped.descripcion_producto, '') ~* '(estuche|llavero|bolso|flor|maceta|separador|ovillo|lana|hilo|aguja|kit)' otro
    from ped
  ), g as (
    select ped.clave, (array_agg(ped.id order by ped.entregado_at desc nulls last, ped.id))[1] pedido_id,
           max(ped.correo) correo, max(ped.nombre) nombre, bool_or(it.otro) otro, bool_or(coalesce(ped.viaja, false)) viaja,
           max(ped.entregado_at) entregado_at,
           bool_and(ped.estado = 'entregado' and ped.entregado_at is not null and not ped.excluido) listo
      from ped join it on it.id = ped.id group by ped.clave
  )
  select g.clave, g.pedido_id, g.correo, initcap(split_part(trim(g.nombre), ' ', 1)), case when g.otro then 'pedido' else 'amigurumi' end, g.entregado_at
    from g, cfg
   where g.listo and cfg.desde is not null and g.entregado_at >= cfg.desde
     and g.correo ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
     and now() >= g.entregado_at + make_interval(days => cfg.dias + case when g.viaja then cfg.dias_camino else 0 end)
     and now() < g.entregado_at + interval '30 days'          -- si estuvo apagada, no revive pedidos viejos
     and not exists (select 1 from crm_encuestas e where e.clave = g.clave)
     and not exists (select 1 from crm_encuestas_bajas b where b.correo = g.correo)
   order by g.entregado_at;
$$;

create function public.fn_encuesta_html(p_nombre text, p_producto text, p_codigo text)
returns text language sql stable security definer set search_path = public as $$
  select format($h$<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#45454A;line-height:1.55;font-size:15px">
<h2 style="color:#C81B6D;margin:0 0 10px">¡Gracias por confiar en nosotras! 💗</h2>
<p style="margin:0 0 14px">Hola%1$s, ya pasaron unos días desde que entregamos tu %2$s y queremos saber cómo te fue.</p>
<p style="margin:0 0 20px">Son 4 preguntas y toma menos de un minuto. Responder es voluntario, y lo que nos cuentes nos ayuda a mejorar.</p>
<p style="text-align:center;margin:0 0 22px"><a href="https://lanarosacrochet.com/encuesta.html#c=%3$s" style="background:#E01E79;color:#ffffff;text-decoration:none;padding:13px 28px;border-radius:999px;font-weight:bold;display:inline-block">Responder la encuesta</a></p>
<p style="margin:0 0 14px;font-size:14px">Si además quieres contarle tu experiencia a otras personas, puedes <a href="https://g.page/r/Cae2iIji5j_XEAI/review" style="color:#C81B6D">dejar una reseña en Google</a>.</p>
<p style="margin:0 0 20px;font-size:14px">¿Todavía no te ha llegado, o algo no salió bien? Escríbenos por <a href="https://wa.me/573205072801" style="color:#C81B6D">WhatsApp</a> o responde este correo.</p>
<p style="margin:0 0 18px;font-size:14px">Con cariño,<br>Lana Rosa Crochet 🧶</p>
<p style="border-top:1px solid #F3E3EC;padding-top:12px;margin:0;font-size:12px;color:#6E6E73">Lana Rosa Crochet · Calle 10 No. 5-37, Villamaría, Caldas. Recibes este correo porque nos compraste.<br><a href="https://lanarosacrochet.com/encuesta.html#baja=%3$s" style="color:#6E6E73">No quiero recibir más encuestas</a></p></div>$h$,
    case when coalesce(p_nombre, '') = '' then '' else ' ' || fn_esc_html(p_nombre) end, p_producto, p_codigo);
$$;

-- p_enviar = false (así viene): solo dice a quién le tocaría, sin guardar ni enviar nada.
create function public.fn_enviar_encuestas(p_enviar boolean default false)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c record; cfg record; v_key text; v_codigo text; n int := 0;
begin
  if not p_enviar then
    return jsonb_build_object('simulacro', true, 'les_toca', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from fn_encuesta_candidatos() x));
  end if;
  select * into cfg from crm_encuesta_config;
  if not cfg.activa then return jsonb_build_object('omitido', 'apagada'); end if;
  select decrypted_secret into v_key from vault.decrypted_secrets where name = 'resend_api_key';
  if v_key is null then return jsonb_build_object('omitido', 'sin llave de correo'); end if;
  for c in select * from fn_encuesta_candidatos() limit 50 loop
    -- quien compra seguido no recibe más de una encuesta al mes
    continue when exists (select 1 from crm_encuestas e where e.correo = c.correo and e.enviada_at > now() - interval '30 days');
    v_codigo := null;
    insert into crm_encuestas (clave, pedido_id, correo, producto, entregado_at, vence_at)
      values (c.clave, c.pedido_id, c.correo, c.producto, c.entregado_at, now() + make_interval(days => cfg.dias_vence))
      on conflict (clave) do nothing returning codigo into v_codigo;
    continue when v_codigo is null;
    perform net.http_post(url := 'https://api.resend.com/emails',
      headers := jsonb_build_object('Authorization', 'Bearer ' || v_key, 'Content-Type', 'application/json'),
      body := jsonb_build_object('from', 'Lana Rosa Crochet <contacto@lanarosacrochet.com>', 'reply_to', 'contacto@lanarosacrochet.com',
        'to', array[c.correo], 'subject', '💗 ¿Cómo te fue con tu ' || c.producto || '?', 'html', fn_encuesta_html(c.nombre, c.producto, v_codigo)));
    n := n + 1;
  end loop;
  return jsonb_build_object('enviadas', n);
end $$;

-- La única puerta pública. Acciones: 'ver', 'responder', 'baja'. No devuelve nombre, correo ni datos del pedido.
create function public.encuesta_posventa(p_codigo text, p_accion text default 'ver', p_respuesta jsonb default '{}'::jsonb)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare e record; v_fel text := p_respuesta->>'felicidad'; v_ate text := p_respuesta->>'atencion'; v_tie text := p_respuesta->>'a_tiempo';
begin
  if coalesce(p_codigo, '') !~ '^[0-9a-f]{48}$' then return jsonb_build_object('estado', 'no_existe'); end if;
  select * into e from crm_encuestas where codigo = p_codigo for update;
  if not found then return jsonb_build_object('estado', 'no_existe'); end if;
  if p_accion = 'baja' then                                   -- la baja sirve siempre, aunque el enlace haya vencido
    insert into crm_encuestas_bajas (correo) values (e.correo) on conflict do nothing;
    return jsonb_build_object('estado', 'baja');
  end if;
  if e.respondida_at is not null then return jsonb_build_object('estado', 'respondida'); end if;
  if e.vence_at < now() then return jsonb_build_object('estado', 'vencida'); end if;
  if p_accion = 'ver' then return jsonb_build_object('estado', 'lista', 'producto', e.producto); end if;
  if p_accion <> 'responder' then return jsonb_build_object('estado', 'no_existe'); end if;
  if coalesce(v_fel, '') !~ '^[1-5]$' or coalesce(v_ate, '') not in ('excelente', 'buena', 'regular', 'mala') or coalesce(v_tie, '') not in ('si', 'no') then
    return jsonb_build_object('estado', 'incompleta');
  end if;
  update crm_encuestas set respondida_at = now(), felicidad = v_fel::smallint, atencion = v_ate, a_tiempo = v_tie,
         mejorar = nullif(left(trim(coalesce(p_respuesta->>'mejorar', '')), 1000), '')
   where id = e.id;
  return jsonb_build_object('estado', 'gracias');
end $$;

revoke all on function public.fn_encuesta_candidatos(), public.fn_encuesta_html(text, text, text), public.fn_enviar_encuestas(boolean) from public, anon, authenticated;
revoke all on function public.encuesta_posventa(text, text, jsonb) from public;
grant execute on function public.encuesta_posventa(text, text, jsonb) to anon, authenticated;
