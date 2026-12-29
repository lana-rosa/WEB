-- Migración 55 · Jennifer (28-dic): vuelve el diseño rosado y el asunto anterior del correo de la encuesta, SIN el enlace de Google.
-- La invitación a Google pasa a la pantalla de «gracias» de encuesta.html, solo con 5 estrellas (decisión de Jennifer, advertida del riesgo con la política de Google).
-- No cambia a quién ni cuándo se envía.

create or replace function public.fn_encuesta_html(p_nombre text, p_producto text, p_codigo text, p_pedido text default '')
returns text language sql stable security definer set search_path = public as $$
  select format($h$<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#45454A;line-height:1.55;font-size:15px">
<h2 style="color:#C81B6D;margin:0 0 10px">¡Gracias por confiar en nosotras! 💗</h2>
<p style="margin:0 0 14px">Hola%1$s, ya pasaron unos días desde que entregamos tu %2$s y queremos saber cómo te fue.</p>
<p style="margin:0 0 20px">Son 4 preguntas y toma menos de un minuto. Responder es voluntario, y lo que nos cuentes nos ayuda a mejorar.</p>
<p style="text-align:center;margin:0 0 22px"><a href="https://lanarosacrochet.com/encuesta.html#c=%3$s" style="background:#E01E79;color:#ffffff;text-decoration:none;padding:13px 28px;border-radius:999px;font-weight:bold;display:inline-block">Responder la encuesta</a></p>
<p style="margin:0 0 20px;font-size:14px">¿Todavía no te ha llegado, o algo no salió bien? Escríbenos por <a href="https://wa.me/573205072801" style="color:#C81B6D">WhatsApp</a> o responde este correo.</p>
<p style="margin:0 0 18px;font-size:14px">Con cariño,<br>Lana Rosa Crochet 🧶</p>
<p style="border-top:1px solid #F3E3EC;padding-top:12px;margin:0;font-size:12px;color:#6E6E73">Lana Rosa Crochet · Calle 10 No. 5-37, Villamaría, Caldas. Recibes este correo porque nos compraste.<br><a href="https://lanarosacrochet.com/encuesta.html#baja=%3$s" style="color:#6E6E73">No quiero recibir más encuestas</a></p></div>$h$,
    case when coalesce(p_nombre, '') = '' then '' else ' ' || fn_esc_html(p_nombre) end, p_producto, p_codigo);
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
        'to', array[c.correo], 'subject', '💗 ¿Cómo te fue con tu ' || c.producto || '?', 'html', fn_encuesta_html(c.nombre, c.producto, v_codigo, v_ref)));
    n := n + 1;
  end loop;
  return jsonb_build_object('enviadas', n);
end $$;
