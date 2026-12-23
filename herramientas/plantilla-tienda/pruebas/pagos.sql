create function pg_temp.ok(t text, b boolean) returns void language plpgsql as $$ begin if b is not true then raise exception 'FALLA: %', t; end if; raise notice 'ok %', t; end $$;
create function pg_temp.pedir(cambios jsonb) returns jsonb language sql as $$ select public.crear_pedido('{"nombre":"Ana","correo":"ana@ejemplo.com","celular":"3000000000","recoge":false,"zona":"Bogotá","ciudad":"Bogotá","direccion":"Calle 1 # 2-3","envio":8000,"es_prueba":false,"total_visto":48000,"productos":[{"slug":"uno","cantidad":2}]}'::jsonb || cambios) $$;
create function pg_temp.pagar(ref text, id text, est text, cent bigint, prueba boolean default false) returns text language sql as $$ select public.registrar_pago(ref, id, est, cent, 'COP', 'NEQUI', prueba) $$;
create function pg_temp.ped(r text) returns public.pedidos language plpgsql volatile as $$ declare v public.pedidos; begin select * into v from public.pedidos where referencia = r; return v; end $$;
create function pg_temp.hay(s text) returns integer language plpgsql volatile as $$ begin return (select existencias from public.productos where slug = s); end $$;
insert into public.productos (nombre, slug, categoria, precio, existencias, publicado) values ('Uno','uno','A',20000,3,true),('Dos','dos','A',15000,50,true),('Oculto','oculto','A',15000,5,false);
do $$
declare r jsonb; ref text; ref2 text; n int; rol text; q text; dio boolean;
begin
  r := pg_temp.pedir('{}'); ref := r->>'referencia';
  perform pg_temp.ok('crea el pedido con el total de la base', (r->>'total')::int = 48000 and ref ~ '^P[0-9]+-[0-9a-f]{20}$');
  perform pg_temp.ok('rechaza un total cambiado en el navegador', pg_temp.pedir('{"total_visto":100}') ? 'error');
  perform pg_temp.ok('rechaza si no mandan el total', pg_temp.pedir('{"total_visto":null}') ? 'error');
  perform pg_temp.ok('rechaza más de lo que hay', pg_temp.pedir('{"productos":[{"slug":"uno","cantidad":4}],"total_visto":88000}') ? 'error');
  perform pg_temp.ok('rechaza más de 10', pg_temp.pedir('{"productos":[{"slug":"dos","cantidad":11}],"total_visto":173000}') ? 'error');
  perform pg_temp.ok('rechaza cantidades negativas', pg_temp.pedir('{"productos":[{"slug":"uno","cantidad":-1}],"total_visto":-12000}') ? 'error');
  perform pg_temp.ok('rechaza un producto oculto', pg_temp.pedir('{"productos":[{"slug":"oculto","cantidad":1}],"total_visto":23000}') ? 'error');
  perform pg_temp.ok('rechaza un carrito vacío', pg_temp.pedir('{"productos":[]}') ? 'error');
  perform pg_temp.ok('crear el pedido no descuenta', pg_temp.hay('uno') = 3);

  perform pg_temp.ok('un valor distinto no marca pagado', pg_temp.pagar(ref,'w1','APPROVED',100) = 'el valor no coincide' and ((pg_temp.ped(ref)).pago='pendiente' and (pg_temp.ped(ref)).alerta is not null));
  perform pg_temp.ok('una prueba no paga un pedido real', pg_temp.pagar(ref,'w1','APPROVED',4800000,true) = 'el ambiente no coincide');
  perform pg_temp.ok('una referencia ajena no daña nada', pg_temp.pagar('otra','w1','APPROVED',4800000) = 'no es un pedido de la página');
  perform pg_temp.ok('rechazado', pg_temp.pagar(ref,'w0','DECLINED',4800000) = 'rechazado');
  perform pg_temp.ok('después de un rechazo se puede pagar', pg_temp.pagar(ref,'w1','APPROVED',4800000) = 'pagado');
  perform pg_temp.ok('al pagar descuenta', pg_temp.hay('uno') = 1);
  perform pg_temp.ok('el aviso repetido no descuenta dos veces', pg_temp.pagar(ref,'w1','APPROVED',4800000) = 'ya estaba' and pg_temp.hay('uno') = 1);
  perform pg_temp.ok('un rechazo tardío no quita lo pagado', pg_temp.pagar(ref,'w0','DECLINED',4800000) = 'sin cambios' and ((pg_temp.ped(ref)).pago='pagado'));
  perform pg_temp.ok('un segundo pago deja alerta', pg_temp.pagar(ref,'w2','APPROVED',4800000) = 'otro pago' and ((pg_temp.ped(ref)).alerta ~ 'w2'));

  perform pg_temp.ok('aviso: sale una vez con lo comprado', public.tomar_aviso(ref) @> '{"total":48000,"productos":["2 × Uno"],"prueba":false}');
  perform pg_temp.ok('aviso: no sale dos veces seguidas', public.tomar_aviso(ref) is null);
  update public.pedidos set aviso_intento = now() - interval '11 minutes' where referencia = ref;
  perform pg_temp.ok('aviso: si falló, se reintenta, sin datos personales', public.tomar_aviso(ref)::text !~* 'ana|calle|3000000000');
  perform public.aviso_enviado(ref); update public.pedidos set aviso_intento = now() - interval '1 day' where referencia = ref;
  perform pg_temp.ok('aviso: enviado, no vuelve a salir', public.tomar_aviso(ref) is null);
  perform pg_temp.ok('aviso: sin pagar no sale', public.tomar_aviso(pg_temp.pedir('{"productos":[{"slug":"dos","cantidad":1}],"total_visto":23000}')->>'referencia') is null);

  update public.productos set existencias = 2 where slug='uno';
  r := pg_temp.pedir('{}'); ref2 := r->>'referencia'; update public.productos set existencias = 1 where slug='uno';
  perform pg_temp.ok('si no alcanza, queda pagado con alerta y en cero', pg_temp.pagar(ref2,'w3','APPROVED',4800000) = 'pagado' and pg_temp.hay('uno') = 0 and ((pg_temp.ped(ref2)).alerta ~ 'Uno'));
  perform pg_temp.ok('anulado', pg_temp.pagar(ref2,'w3','VOIDED',4800000) = 'anulado');
  perform pg_temp.ok('un aviso viejo no revive un anulado', pg_temp.pagar(ref2,'w3','APPROVED',4800000) = 'ya estaba' and ((pg_temp.ped(ref2)).pago='anulado'));

  r := pg_temp.pedir('{"recoge":true,"zona":"Recoger","ciudad":"","direccion":"","envio":0,"es_prueba":true,"total_visto":15000,"productos":[{"slug":"dos","cantidad":1}]}');
  perform pg_temp.ok('de prueba y para recoger: paga sin descontar', pg_temp.pagar(r->>'referencia','t1','APPROVED',1500000,true) = 'pagado' and pg_temp.hay('dos') = 50 and ((pg_temp.ped(r->>'referencia')).alerta is null));
  perform pg_temp.ok('por_preparar: solo lo pagado de verdad', (select count(*) from public.por_preparar) = 1);
  perform pg_temp.ok('la consulta no muestra datos personales', public.consultar_pedido(ref)::text !~* 'ana|calle|3000000000');

  update public.pedidos set creado = now() - interval '31 days', pago = 'pendiente' where referencia = ref2;
  r := pg_temp.pedir('{"productos":[{"slug":"dos","cantidad":1}],"total_visto":23000}');
  perform pg_temp.ok('borra lo no pagado de más de 30 días y deja lo pagado', (pg_temp.ped(ref2)).id is null and (pg_temp.ped(ref)).id is not null);
  for n in 1..9 loop r := pg_temp.pedir('{"productos":[{"slug":"dos","cantidad":1}],"total_visto":23000}'); end loop;
  perform pg_temp.ok('frena los intentos repetidos', r->>'error' ~ 'intentos');

  foreach rol in array array['anon','authenticated'] loop
    foreach q in array array['select * from public.pedidos','select * from public.pedido_productos','select * from public.por_preparar','select public.crear_pedido(''{}'')','select public.consultar_pedido(''x'')','select public.registrar_pago(''x'',''x'',''APPROVED'',1,''COP'',''x'',false)','select public.tomar_aviso(''x'')','select public.aviso_enviado(''x'')','update public.pedidos set pago=''pagado''','update public.productos set precio=1'] loop
      dio := false; execute 'set local role ' || rol;
      begin execute q; exception when insufficient_privilege then dio := true; end;
      reset role; perform pg_temp.ok(rol || ' no puede: ' || q, dio);
    end loop;
  end loop;
  set local role service_role; perform public.consultar_pedido('x'); reset role;
  raise notice 'TODO BIEN';
end $$;
