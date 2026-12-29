-- Prueba de migracion-51/52 con datos inventados en un Postgres LOCAL vacío (nunca en la base real):
--   createdb encuesta && psql -d encuesta -v ON_ERROR_STOP=1 -f herramientas/pruebas/probar_encuesta.sql
\set QUIET on
select format('create role %I', r) from unnest(array['anon','authenticated','service_role']) r where not exists (select 1 from pg_roles where rolname = r) \gexec
create schema extensions; create extension pgcrypto schema extensions;
create schema vault; create table vault.decrypted_secrets(name text, decrypted_secret text); insert into vault.decrypted_secrets values ('resend_api_key','falsa');
create schema net; create table net.cola(body jsonb); create function net.http_post(url text, headers jsonb, body jsonb) returns bigint language sql as 'insert into net.cola values (body); select 1::bigint';
create schema cron; create function cron.schedule(a text,b text,c text) returns bigint language sql as 'select 1::bigint';
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant execute on functions to authenticated;
create function fn_esc_html(t text) returns text language sql as $$ select replace(replace(t,'&','&amp;'),'<','&lt;') $$;
create function fn_rol_actual() returns text language sql stable as $$ select nullif(current_setting('prueba.rol', true),'') $$;
create function fn_correo_compra_web(p uuid, e boolean default true) returns text language sql as $$ select 'x · <a href="https://g.page/r/Cae2iIji5j_XEAI/review" style="a">Deja tu reseña en Google</a></p>'::text $$;
create table terceros(id uuid primary key default gen_random_uuid(), primer_nombre text, nombre_completo text, email text);
create table inventario_items(id uuid primary key default gen_random_uuid(), tipo text, categoria_web text);
create table pedidos_canal_venta(id uuid primary key default gen_random_uuid(), estado text, tercero_id uuid, referencia_crm_id uuid, tipo_entrega text, inventario_item_id uuid, descripcion_producto text, consecutivo text default 'PED-1');
create table pedidos_canal_lineas(pedido_id uuid, inventario_item_id uuid);
create table pedidos_canal_historial(pedido_id uuid, estado text, created_at timestamptz);
create table pedidos_web(referencia text default 'LRW-1', id uuid primary key default gen_random_uuid(), correo text, nombre text, ciudad text, es_prueba boolean, es_digital boolean, erp_pedidos uuid[]);
create function trg() returns trigger language plpgsql as 'begin return new; end'; create trigger trg_correo_calificar after insert on pedidos_canal_venta for each row execute function trg();
grant usage on schema public to anon, authenticated;
\ir ../cuentas-clientes/migracion-51-encuesta-posventa.sql
\ir ../cuentas-clientes/migracion-54-correo-encuesta-sencillo.sql
\ir ../cuentas-clientes/migracion-55-correo-encuesta-sin-google.sql
\ir ../cuentas-clientes/migracion-56-correo-encuesta-con-google.sql

create function ped(p_correo text, p_dias numeric, p_tipo text default 'recogida', p_desc text default 'Osito', p_estado text default 'entregado', p_crm uuid default null) returns uuid language plpgsql as $$
declare t uuid; p uuid; begin
  insert into terceros(primer_nombre,nombre_completo,email) values ('ANA','ANA PRUEBA',p_correo) returning id into t;
  insert into pedidos_canal_venta(estado,tercero_id,tipo_entrega,descripcion_producto,referencia_crm_id) values (p_estado,t,p_tipo,p_desc,p_crm) returning id into p;
  if p_dias is not null then insert into pedidos_canal_historial values (p,'entregado',now()-p_dias*interval '1 day'); end if; return p; end $$;
create function ok(b boolean, t text) returns void language plpgsql as $$ begin if b is not true then raise exception 'FALLA: %', t; end if; raise notice 'bien: %', t; end $$;
create function toca(c text) returns boolean language sql as 'select exists(select 1 from fn_encuesta_candidatos() where correo=c)';
do $$ declare w uuid; a uuid; b uuid; cod text; r jsonb; crm uuid := gen_random_uuid(); begin
  perform ped('cinco@x.co',5.1); perform ped('cuatro@x.co',4.9); perform ped('viaja6@x.co',6,'nacional'); perform ped('viaja8@x.co',8.1,'nacional');
  perform ped('viejo@x.co',31); perform ped('sinfecha@x.co',null); perform ped('taller@x.co',9,'recogida','Osito','en_preparacion'); perform ped('malo',9);
  perform ped('Llave@X.co',9,'recogida','Llavero de pulpo'); perform ped('baja@x.co',9);
  perform ped('doble@x.co',9,'recogida','Osito','entregado',crm); perform ped('doble@x.co',9,'recogida','Gato','entregado',crm);
  perform ped('dos@x.co',9); perform ped('dos@x.co',10);
  a := ped(null,9,null); b := ped(null,9,null); insert into pedidos_web(correo,nombre,ciudad,erp_pedidos) values ('web@x.co','<b>luz marina','Cali',array[a,b]);
  a := ped(null,9,null); b := ped(null,null,null,'Osito','en_preparacion'); insert into pedidos_web(correo,nombre,ciudad,erp_pedidos) values ('parcial@x.co','Eva','Cali',array[a,b]);
  a := ped(null,9,null); insert into pedidos_web(correo,nombre,es_prueba,erp_pedidos) values ('prueba@x.co','Eva',true,array[a]);
  insert into crm_encuestas_bajas values ('baja@x.co');
  perform ok(fn_enviar_encuestas(true)->>'omitido'='apagada' and (select count(*) from net.cola)=0,'nace apagada, no envía');
  perform ok((select count(*) from fn_encuesta_candidatos())=0,'sin fecha de inicio no hay a quién enviar');
  update crm_encuesta_config set desde = now()-interval '60 days';
  perform ok(toca('cinco@x.co') and not toca('cuatro@x.co'),'5 días si recoge');
  perform ok(toca('viaja8@x.co') and not toca('viaja6@x.co'),'5 + 3 días si viaja');
  perform ok(not toca('viejo@x.co') and not toca('sinfecha@x.co'),'no revive viejos ni sin fecha');
  perform ok(not toca('taller@x.co') and not toca('malo') and not toca('prueba@x.co'),'fuera: en taller, sin correo, de prueba');
  perform ok(not toca('parcial@x.co') and toca('web@x.co'),'compra web: espera a que esté toda entregada');
  perform ok(not toca('baja@x.co'),'respeta la baja');
  perform ok((select count(*) from fn_encuesta_candidatos() where correo in ('doble@x.co','web@x.co'))=2,'un renglón por compra');
  perform ok((select producto from fn_encuesta_candidatos() where correo='llave@x.co')='pedido' and (select producto from fn_encuesta_candidatos() where correo='cinco@x.co')='amigurumi','dice pedido o amigurumi');
  r := fn_enviar_encuestas(); perform ok(r->>'simulacro'='true' and (select count(*) from crm_encuestas)=0 and (select count(*) from net.cola)=0,'el simulacro no guarda ni envía');
  update crm_encuesta_config set activa = true;
  r := fn_enviar_encuestas(true); perform ok((r->>'enviadas')::int=6 and (select count(*) from net.cola)=6,'encendida: 6 correos');
  perform ok((select count(*) from net.cola where body->'to'->>0='dos@x.co')=1,'máximo una al mes por persona');
  perform ok((select body->>'html' from net.cola where body->'to'->>0='web@x.co') ilike '%&lt;b>luz%','el nombre no mete código en el correo');
  perform ok((select body->>'subject' from net.cola where body->'to'->>0='web@x.co')='Tu pedido LRW-1: ¿cómo te fue?' and (select body->>'subject' from net.cola where body->'to'->>0='cinco@x.co')='Tu pedido PED-1: ¿cómo te fue?','el asunto lleva el número del pedido');
  r := fn_enviar_encuestas(true); perform ok((r->>'enviadas')::int=0,'repetir no reenvía');
  select codigo into cod from crm_encuestas where correo='cinco@x.co';
  perform ok(encuesta_posventa('abc')->>'estado'='no_existe' and encuesta_posventa(repeat('0',48))->>'estado'='no_existe' and encuesta_posventa(null)->>'estado'='no_existe','código inventado no entra');
  perform ok(encuesta_posventa(cod)='{"estado":"lista","producto":"amigurumi"}','el código abre y no muestra datos personales');
  perform ok(encuesta_posventa(cod,'responder','{"felicidad":9,"atencion":"buena","a_tiempo":"si"}')->>'estado'='incompleta' and encuesta_posventa(cod,'responder',null)->>'estado'='incompleta','rechaza respuestas malas');
  perform ok(encuesta_posventa(cod,'responder',jsonb_build_object('felicidad','5','atencion','buena','a_tiempo','si','mejorar',repeat('a',2000)))->>'estado'='gracias','guarda');
  perform ok(encuesta_posventa(cod,'responder','{"felicidad":1,"atencion":"mala","a_tiempo":"no"}')->>'estado'='respondida' and (select felicidad=5 and length(mejorar)=1000 from crm_encuestas where codigo=cod),'un solo uso');
  select codigo into cod from crm_encuestas where correo='web@x.co'; update crm_encuestas set vence_at=now()-interval '1 day' where codigo=cod;
  perform ok(encuesta_posventa(cod)->>'estado'='vencida' and encuesta_posventa(cod,'responder','{"felicidad":1,"atencion":"mala","a_tiempo":"no"}')->>'estado'='vencida','vencida no recibe');
  perform ok(encuesta_posventa(cod,'baja')->>'estado'='baja','la baja responde'); perform ok(exists(select 1 from crm_encuestas_bajas where correo='web@x.co'),'la baja sirve aunque haya vencido');
end $$;
-- Permisos
create function niega(q text) returns boolean language plpgsql as $$ begin execute q; return false; exception when insufficient_privilege then return true; end $$; grant execute on function niega(text), ok(boolean,text) to anon;
set role anon;
select ok(niega('select * from crm_encuestas') and niega('select * from crm_encuestas_bajas') and niega('select fn_enviar_encuestas()') and niega('select fn_encuesta_candidatos()'),'el público no ve tablas ni envía');
select ok(encuesta_posventa('abc')->>'estado'='no_existe','el público sí abre la puerta de la encuesta');
reset role; set role authenticated; select set_config('prueba.rol','cajero',false);
select ok((select count(*) from crm_encuestas)=0 and niega('select fn_enviar_encuestas()') and niega('update crm_encuestas set felicidad=1'),'otra usuaria no ve ni cambia');
select set_config('prueba.rol','administrador',false); select ok((select count(*) from crm_encuestas)=6,'la administradora sí ve');
reset role;
\ir ../cuentas-clientes/migracion-52-encender-encuesta.sql
select ok(fn_correo_compra_web(gen_random_uuid())='x</p>','al encender, el recibo deja de pedir la reseña de Google');
