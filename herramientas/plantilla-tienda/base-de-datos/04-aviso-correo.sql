-- AVISO POR CORREO DE CADA VENTA (opcional). Se corre después de 03-pagos.sql: SQL Editor → New query → pegar todo → Run.
-- Se puede correr más de una vez. El correo va solo a la dueña y no lleva nombre, dirección ni celular de quien compró.

begin;

alter table public.pedidos add column if not exists aviso_intento timestamptz, add column if not exists avisado_el timestamptz;
comment on column public.pedidos.avisado_el is 'Cuándo salió el correo de esta venta. Vacío = no ha salido.';

-- Aparta el aviso para que no salgan dos correos de la misma venta. Si el envío falla, se puede volver a tomar a los 10 minutos.
create or replace function public.tomar_aviso(p_referencia text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v public.pedidos;
begin
  update public.pedidos set aviso_intento = now()
  where referencia = p_referencia and pago = 'pagado' and avisado_el is null and (aviso_intento is null or aviso_intento < now() - interval '10 minutes')
  returning * into v;
  if not found then return null; end if;
  return jsonb_build_object('numero', v.numero, 'total', v.total, 'recoge', v.recoge, 'zona', v.zona, 'es_regalo', v.es_regalo, 'alerta', v.alerta, 'prueba', v.es_prueba,
    'productos', (select jsonb_agg(l.cantidad || ' × ' || l.nombre order by l.nombre) from public.pedido_productos l where l.pedido_id = v.id));
end $$;

create or replace function public.aviso_enviado(p_referencia text) returns void
language sql security definer set search_path = '' as $$
  update public.pedidos set avisado_el = now() where referencia = p_referencia
$$;

revoke execute on function public.tomar_aviso(text), public.aviso_enviado(text) from public, anon, authenticated;
grant execute on function public.tomar_aviso(text), public.aviso_enviado(text) to service_role;

commit;
