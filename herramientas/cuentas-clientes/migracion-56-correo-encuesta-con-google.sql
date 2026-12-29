-- Migración 56 · La invitación a Google vuelve al correo de la encuesta (E36), igual para todas; sale de la página de «gracias». Deshace la 55. APLICADA el 28-dic-2026 con el sí de Jennifer.

create or replace function public.fn_encuesta_html(p_nombre text, p_producto text, p_codigo text, p_pedido text default '')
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
