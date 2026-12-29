-- Migración 54 · Correo de la encuesta como carta sencilla (E36), para que Gmail no lo mande a Promociones. APLICADA el 28-dic-2026 con el sí de Jennifer.
-- Las dos pruebas (27 y 28-dic) cayeron en Promociones con SPF, DKIM y DMARC aprobados; el recibo, del mismo remitente, cae en Notificaciones.
-- Cambia solo el texto, el diseño y el asunto (con el número del pedido, sin emoji ni botón). No cambia a quién ni cuándo se envía.

drop function public.fn_encuesta_html(text, text, text);
create function public.fn_encuesta_html(p_nombre text, p_producto text, p_codigo text, p_pedido text default '')
returns text language sql stable security definer set search_path = public as $$
  select format($h$<div style="font-family:Arial,sans-serif;max-width:520px;color:#222222;line-height:1.55;font-size:15px">
<p>Hola%1$s:</p>
<p>Hace unos días entregamos tu pedido%4$s y queremos saber cómo te fue con tu %2$s.</p>
<p>¿Nos cuentas? Son 4 preguntas y toma menos de un minuto:<br><a href="https://lanarosacrochet.com/encuesta.html#c=%3$s">Responder las preguntas de mi pedido</a></p>
<p>Responder es voluntario. Si además quieres contar tu experiencia en Google, puedes <a href="https://g.page/r/Cae2iIji5j_XEAI/review">dejar una reseña aquí</a>.</p>
<p>Si todavía no te ha llegado o algo no salió bien, responde este correo o escríbenos al WhatsApp 320 507 2801 y lo revisamos contigo.</p>
<p>Con cariño,<br>Lana Rosa Crochet<br>Calle 10 No. 5-37, Villamaría, Caldas</p>
<p style="font-size:12px;color:#666666">Te escribimos porque nos compraste. <a href="https://lanarosacrochet.com/encuesta.html#baja=%3$s" style="color:#666666">No quiero recibir más encuestas</a></p></div>$h$,
    case when coalesce(p_nombre, '') = '' then '' else ' ' || fn_esc_html(p_nombre) end,
    case when p_producto = 'amigurumi' then 'amigurumi' else 'compra' end, p_codigo,
    case when coalesce(p_pedido, '') = '' then '' else ' ' || fn_esc_html(p_pedido) end);
$$;

create or replace function public.fn_enviar_encuestas(p_enviar boolean default false)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c record; cfg record; v_key text; v_codigo text; v_ref text; n int := 0;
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
    select coalesce((select w.referencia from pedidos_web w where p.id = any(w.erp_pedidos) limit 1), p.consecutivo) into v_ref from pedidos_canal_venta p where p.id = c.pedido_id;
    perform net.http_post(url := 'https://api.resend.com/emails',
      headers := jsonb_build_object('Authorization', 'Bearer ' || v_key, 'Content-Type', 'application/json'),
      body := jsonb_build_object('from', 'Lana Rosa Crochet <contacto@lanarosacrochet.com>', 'reply_to', 'contacto@lanarosacrochet.com',
        'to', array[c.correo], 'subject', 'Tu pedido ' || v_ref || ': ¿cómo te fue?', 'html', fn_encuesta_html(c.nombre, c.producto, v_codigo, v_ref)));
    n := n + 1;
  end loop;
  return jsonb_build_object('enviadas', n);
end $$;

revoke all on function public.fn_encuesta_html(text, text, text, text), public.fn_enviar_encuestas(boolean) from public, anon, authenticated;
