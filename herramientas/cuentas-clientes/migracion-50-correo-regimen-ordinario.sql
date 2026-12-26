-- Correos de compra y de membresía: el régimen correcto (26-dic-2026).
-- Decían «Régimen Simple de Tributación (SIMPLE)»; Sara está en el régimen ordinario y no es responsable de IVA
-- (RUT del 19-sep-2026, decisión registrada por Jennifer, ERP docs/temas/contabilidad-decisiones.md).
-- Solo cambia esa frase; conserva permisos y search_path (create or replace). Idempotente. 🔴 Aplicar solo con el sí de Jennifer.
do $do$
declare
  f regprocedure; d text;
  viejo constant text := 'Régimen Simple de Tributación (SIMPLE) · No responsable de IVA.';
  nuevo constant text := 'Régimen ordinario · No responsable de IVA.';
begin
  for f in select p.oid::regprocedure from pg_proc p
           where p.pronamespace = 'public'::regnamespace and p.proname in ('fn_correo_compra_web','fn_correo_membresia') loop
    d := pg_get_functiondef(f);
    if position(viejo in d) = 0 then raise notice '% ya está corregida', f; continue; end if;
    execute replace(d, viejo, nuevo);
  end loop;
end $do$;
