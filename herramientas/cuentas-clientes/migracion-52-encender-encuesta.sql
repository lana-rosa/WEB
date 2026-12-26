-- Migración 52 · ENCENDER la encuesta (E36). 🔴 NO CORRER sin el sí de Jennifer: desde aquí salen correos a clientes.
-- Antes: (1) migración 51 aplicada, (2) encuesta.html publicada y probada, (3) la finalidad de la encuesta publicada en politicas.html.

-- 1. El recibo de compra deja de pedir la reseña de Google (ahora la pide la encuesta). Conserva el resto tal como esté (incluida la migración 50).
do $$
declare v text := pg_get_functiondef('public.fn_correo_compra_web(uuid,boolean)'::regprocedure); n text;
begin
  n := regexp_replace(v, ' · <a href="https://g\.page/r/Cae2iIji5j_XEAI/review"[^>]*>Deja tu reseña en Google</a>', '');
  if n = v or n like '%g.page/r/%' then raise exception 'No se encontró el enlace de Google en el recibo: revisar antes de encender'; end if;
  execute n;
end $$;

-- 2. fn_correo_calificar nunca ha enviado (lee terceros.nombre, columna que no existe) y pediría otra calificación: se retira su disparador.
drop trigger if exists trg_correo_calificar on public.pedidos_canal_venta;

-- 3. Solo pedidos entregados de ahora en adelante; revisión diaria a las 9:40 a. m. de Colombia.
update public.crm_encuesta_config set activa = true, desde = now();
select cron.schedule('encuesta-posventa', '40 14 * * *', $$select public.fn_enviar_encuestas(true)$$);

-- Para apagarla: update public.crm_encuesta_config set activa = false;
