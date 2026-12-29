// node probar.mjs <base de datos>  (lo llama probar.sh). Fotos inventadas y fechas simuladas.
import { execFileSync } from 'node:child_process';
import { limpiarJpeg, recibir, borrar, VERSION, MAXIMO } from './nucleo.js';
const BD = process.argv[2]; let n = 0, mal = 0; const ok = (c, t) => { n++; if (!c) { mal++; console.log('MAL:', t); } };
const sql = (q) => execFileSync('psql', ['-d', BD, '-v', 'ON_ERROR_STOP=1', '-qAtX', '-c', q], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const falla = (q) => { try { sql(q); return ''; } catch (e) { return String(e.stderr) || 'error'; } }, c = (s) => "'" + String(s).replace(/'/g, "''") + "'";
const ser = (rol, uid, q) => `begin; set local role ${rol}; set local prueba.uid = '${uid || ''}'; ${q}; commit`;
const ADM = '00000000-0000-0000-0000-000000000001', CAJ = '00000000-0000-0000-0000-000000000002', admin = (q) => ser('authenticated', ADM, q);
const seg = (m, t) => { const d = Buffer.from(t); return Buffer.concat([Buffer.from([0xFF, m, (d.length + 2) >> 8, (d.length + 2) & 255]), d]); };
const foto = new Uint8Array(Buffer.concat([Buffer.from([0xFF, 0xD8]), seg(0xE0, 'JFIF'), seg(0xE1, 'Exif GPS 5.04,-75.51'), seg(0xFE, 'celular'), seg(0xDB, 'tabla'), seg(0xDA, 'x'), Buffer.from([1, 2, 3, 0xFF, 0xD9])]));
const disco = new Map(); let permitido = true, roto = false;
const casa = { permitido: async () => permitido, guardar: async (r, b) => { disco.set(r, b); }, quitar: async (r) => { if (roto) throw new Error('almacenamiento caído'); disco.delete(r); },
  registrar: async (r, ruta, v, m, p) => { sql(ser('service_role', '', `select public.fn_foto_registrar(${c(r)},${c(ruta)},${c(v)},${m},${c(JSON.stringify(p))}::jsonb)`)); } };
const P = { version: VERSION, datos: true, terceros: true, menor: false }, manda = (x, b) => recibir(b || foto, { ...P, ...x }, casa);
const estado = (cuando) => JSON.parse(sql(`select coalesce(json_agg(e),'[]') from public.fn_fotos_estado(${c(cuando)}) e`)), una = (r, cuando) => estado(cuando).find((x) => x.radicado === r);
// recibir
const lim = Buffer.from(limpiarJpeg(foto)).toString('latin1'); ok(!/GPS|celular/.test(lim) && /tabla/.test(lim), 'quedan datos ocultos en la foto');
for (const [x, t] of [[{ datos: false }, 'sin datos'], [{ terceros: undefined }, 'sin terceros'], [{ menor: undefined }, 'sin decir si hay menor'], [{ menor: true }, 'menor sin representante'], [{ version: 'vieja' }, 'texto viejo']]) ok((await manda(x)).estado === 400, 'aceptó ' + t);
ok((await manda({}, new Uint8Array([1, 2, 3, 4]))).estado === 400, 'aceptó algo que no es foto'); ok((await manda({}, new Uint8Array(MAXIMO + 1))).estado === 413, 'aceptó una foto enorme');
permitido = false; ok((await manda({})).estado === 429, 'no frena el abuso'); permitido = true; ok(disco.size === 0, 'quedó una foto rechazada');
try { await recibir(foto, P, { ...casa, registrar: async () => { throw new Error('x'); } }); ok(false, 'no avisó'); } catch { ok(disco.size === 0, 'quedó foto sin constancia'); }
const R = {}; for (const [k, x] of Object.entries({ cot: { ia: false, publicar: true }, sigue: {}, entregado: {}, pareja: {}, tejiendo: {}, reclamo: {}, anulado: {}, pide: {}, menor: { menor: true, menores: true, ia: true } })) R[k] = (await manda(x)).radicado;
ok(disco.size === 9 && new Set(Object.values(R)).size === 9 && /^AM-[A-Z2-9]{8}$/.test(R.cot), 'no guardó las nueve');
const aut = (r) => sql(`select string_agg(tema||'='||respuesta, ',' order by tema) from public.fotos_autorizaciones where radicado=${c(r)}`);
ok(aut(R.cot) === 'datos=true,ia=false,publicar=true,terceros=true', 'autorizaciones mal anotadas: ' + aut(R.cot)); ok(aut(R.sigue) === 'datos=true,terceros=true', 'inventó una respuesta');
ok(aut(R.menor) === 'datos=true,ia=false,menores=true,terceros=true', 'la foto de un menor quedó con IA');
ok(/no van a inteligencia/.test(falla(`select public.fn_foto_registrar('X','x','v',true,'{"datos":true,"terceros":true,"menores":true,"ia":true}')`)), 'la base acepta IA con menor');
ok(/no se cambia/.test(falla('update public.fotos_autorizaciones set respuesta=false')), 'se puede cambiar una constancia');
// permisos
const cuenta = (rol, u) => { try { return sql(ser(rol, u, 'select count(*) from public.fotos_cliente')); } catch { return 'no'; } };
ok(cuenta('anon') === 'no' && cuenta('authenticated', CAJ) === '0' && cuenta('authenticated', ADM) === '9', 'acceso mal: ' + [cuenta('anon'), cuenta('authenticated', CAJ), cuenta('authenticated', ADM)]);
sql("insert into storage.objects values ('fotos-clientes','a.jpg')"); const ve = (rol, u) => sql(ser(rol, u, 'select count(*) from storage.objects'));
ok(ve('anon') === '0' && ve('authenticated', CAJ) === '0' && ve('authenticated', ADM) === '1', 'el archivo lo ve quien no debe');
ok(falla(ser('anon', '', "insert into storage.objects values ('fotos-clientes','b.jpg')")), 'cualquiera puede subir'); ok(sql("select public from storage.buckets") === 'f', 'almacenamiento público');
for (const f of ['fn_fotos_estado()', "fn_foto_borrada('a','b')", "fn_foto_registrar('a','b','c',false,'{}')", "fn_foto_admin('a','borrar')"]) ok(/permission denied/.test(falla(ser('anon', '', 'select public.' + f))), 'abierta: ' + f);
ok(/Solo la admin/.test(falla(ser('authenticated', CAJ, `select public.fn_foto_admin('${R.cot}','borrar')`))), 'la caja puede borrar');
// plazos: hoy simulado = 1-abr-2027
const f = (k, d) => sql(`update public.fotos_cliente set recibida=${c(d)}, ultima_conversacion=${c(d)} where radicado=${c(R[k])}`), HOY = '2027-04-01 12:00-05';
const id = (i) => `00000000-0000-0000-0000-0000000001${i}`, orden = (i, e, d) => sql(`insert into public.ordenes_produccion values ('${id(i)}',${c(e)},${d ? c(d) : 'null'})`), une = (k, ...i) => sql(admin(`select public.fn_foto_admin('${R[k]}','confirmar',array[${i.map((x) => c(id(x))).join()}]::uuid[])`));
orden('01', 'entregada', '2027-01-01 23:30-05'); orden('02', 'entregada', '2026-12-01 10:00-05'); orden('03', 'en_proceso'); orden('04', 'en_proceso'); orden('05', 'entregada', '2026-11-01 10:00-05'); orden('06', 'anulada');
une('entregado', '01'); une('pareja', '02', '03'); une('tejiendo', '04'); une('reclamo', '05'); une('anulado', '06');
sql(admin(`select public.fn_foto_admin('${R.reclamo}','reclamo',null,'Pieza suelta','2027-05-01')`)); sql(admin(`select public.fn_foto_admin('${R.pide}','borrar')`));
for (const [k, d] of Object.entries({ cot: '2027-03-01 23:30-05', sigue: '2027-03-20 12:00-05', entregado: '2026-11-01 12:00-05', pareja: '2026-11-01 12:00-05', tejiendo: '2026-11-01 12:00-05', reclamo: '2026-10-01 12:00-05', anulado: '2027-02-01 12:00-05', pide: '2027-03-31 12:00-05', menor: '2027-03-30 12:00-05' })) f(k, d);
ok(!una(R.cot, '2027-03-31 23:59-05').vencida && una(R.cot, '2027-04-01 00:01-05').vencida, 'los 30 días no son exactos'); ok(!una(R.entregado, '2027-04-01 23:59-05').vencida && una(R.entregado, '2027-04-02 00:01-05').vencida, 'los 90 días no son exactos');
const s = (k) => una(R[k], HOY); ok(s('pareja').situacion === 'Pedido sin entregar' && !s('pareja').vencida, 'borra una pareja a medio entregar'); ok(s('tejiendo').se_borra_el === null, 'borra un pedido sin entregar');
ok(s('reclamo').situacion === 'En reclamo' && !s('reclamo').vencida && una(R.reclamo, '2027-05-01 12:00-05').situacion === 'Reclamo: toca revisarlo', 'reclamo mal'); ok(s('anulado').vencida, 'pedido anulado no cuenta como cotización');
sql(`delete from public.ordenes_produccion where id='${id('04')}'`); ok(!s('tejiendo').vencida, 'borrar la orden borra la foto');
if (process.argv[3] === 'tabla') console.log(JSON.stringify(Object.keys(R).map((k) => ({ k, ...s(k) }))));
// borrado
const B = { estado: async () => estado(HOY), quitar: casa.quitar, anotar: async (r, m) => { sql(ser('service_role', '', `select public.fn_foto_borrada(${c(r)},${c(m)})`)); } };
let r = await borrar(B, true); ok(r.vencidas === 3 && disco.size === 9, 'el ensayo borró o contó mal'); roto = true; r = await borrar(B); ok(r.fallas === 3 && disco.size === 9 && sql('select count(*) from public.fotos_cliente where borrada_el is not null') === '0', 'anotó como borrada una foto que sigue'); roto = false;
r = await borrar(B); ok(r.borradas === 3 && disco.size === 6 && !una(R.cot, HOY) && !una(R.pide, HOY), 'no borró las tres'); ok(aut(R.cot).startsWith('datos=true'), 'se perdió la constancia'); r = await borrar(B); ok(r.vencidas === 0, 'repite el borrado');
console.log(mal ? `${mal} de ${n} mal` : `Todo bien: ${n} revisiones`); process.exit(mal ? 1 : 0);
