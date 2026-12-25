-- Migración 49 (25-dic-2026): reintento automático del envío de pedidos pagados al CRM.
-- Motivo: la base del CRM estaba pausada y el pedido LRW-2026-0019-973C no llegó (enviar-pedido-web-crm falló con error de DNS).
-- Cada 15 minutos, la base busca pedidos web PAGADOS (reales, no digitales) que siguen sin crm_enviado_at desde hace más de 10 minutos
-- (y de los últimos 30 días) y llama a la Edge Function enviar-pedido-web-crm con el secreto del puente que ya guarda la bóveda
-- (crm_puente_secreto); la función acepta ese secreto además de la llave de servicio (v26). No hay llaves nuevas.
-- La función no duplica: si el pedido ya fue enviado responde ya_enviado. El último error queda en pedidos_web.crm_error.
-- La función nace CERRADA: solo la usa pg_cron (postgres).
create or replace function public.fn_reintentar_envio_crm() returns jsonb
language plpgsql security definer set search_path = public as $$
declare r record; n int := 0; v_secreto text;
begin
  v_secreto := fn_secreto_crm();
  if v_secreto is null then return jsonb_build_object('error', 'sin_secreto'); end if;
  for r in
    select id from pedidos_web
     where estado = 'pagado' and coalesce(es_prueba, false) = false and coalesce(es_digital, false) = false
       and crm_enviado_at is null
       and pagado_at < now() - interval '10 minutes' and pagado_at > now() - interval '30 days'
     order by pagado_at limit 10
  loop
    perform net.http_post(
      url := 'https://ngjoognzvehwjtpqwrqe.supabase.co/functions/v1/enviar-pedido-web-crm',
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-puente-clave', v_secreto),
      body := jsonb_build_object('pedido_id', r.id),
      timeout_milliseconds := 40000);
    n := n + 1;
  end loop;
  return jsonb_build_object('reintentados', n);
end $$;
revoke all on function public.fn_reintentar_envio_crm() from public, anon, authenticated;

select cron.schedule('reintentar-envio-crm', '*/15 * * * *', $$select public.fn_reintentar_envio_crm()$$);
