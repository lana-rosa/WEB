-- Migración 53 (27-dic-2026): aviso por correo de pedidos pagados que llevan más de 2 h sin llegar al CRM.
-- Cada 30 minutos, si hay alguno, llama a la Edge Function avisar-pedido-sin-crm (que no repite pedidos ya avisados).
-- La función nace CERRADA: solo la usa pg_cron (postgres).
create or replace function public.fn_avisar_pedidos_sin_crm() returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_secreto text;
begin
  if not exists (select 1 from pedidos_web
                  where estado = 'pagado' and coalesce(es_prueba, false) = false and coalesce(es_digital, false) = false
                    and crm_enviado_at is null
                    and pagado_at < now() - interval '2 hours' and pagado_at > now() - interval '30 days') then
    return jsonb_build_object('pendientes', false);
  end if;
  v_secreto := fn_secreto_crm();
  if v_secreto is null then return jsonb_build_object('error', 'sin_secreto'); end if;
  perform net.http_post(
    url := 'https://ngjoognzvehwjtpqwrqe.supabase.co/functions/v1/avisar-pedido-sin-crm',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-puente-clave', v_secreto),
    body := '{}'::jsonb,
    timeout_milliseconds := 40000);
  return jsonb_build_object('pendientes', true);
end $$;
revoke all on function public.fn_avisar_pedidos_sin_crm() from public, anon, authenticated;

select cron.schedule('avisar-pedidos-sin-crm', '7,37 * * * *', $$select public.fn_avisar_pedidos_sin_crm()$$);
