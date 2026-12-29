// Reglas de recibir y borrar fotos, sin depender de Supabase: por eso se prueban aquí (probar.mjs). BORRADOR.
export const VERSION = '29-dic-2026', MAXIMO = 4 * 1024 * 1024, LETRAS = 'ACDEFGHJKLMNPQRTUVWXYZ2346789'; // sin letras que se confundan
export function radicado() { const l = []; while (l.length < 8) for (const x of crypto.getRandomValues(new Uint8Array(16))) if (x < 232 && l.length < 8) l.push(LETRAS[x % 29]); return 'AM-' + l.join(''); }
export function limpiarJpeg(b) { // quita ubicación, fecha y modelo del celular; devuelve null si no es un JPEG completo
  if (b.length < 4 || b[0] !== 0xFF || b[1] !== 0xD8 || b[b.length - 2] !== 0xFF || b[b.length - 1] !== 0xD9) return null;
  const partes = [b.subarray(0, 2)]; let i = 2;
  while (i + 4 <= b.length) {
    if (b[i] !== 0xFF) return null;
    const m = b[i + 1], n = 2 + (b[i + 2] << 8 | b[i + 3]); if (n < 4 || i + n > b.length) return null;
    if (m === 0xDA) { partes.push(b.subarray(i)); const s = new Uint8Array(partes.reduce((a, p) => a + p.length, 0)); let k = 0; for (const p of partes) { s.set(p, k); k += p.length; } return s; }
    if (!((m >= 0xE1 && m <= 0xEF) || m === 0xFE)) partes.push(b.subarray(i, i + n));
    i += n;
  }
  return null;
}
export function revisar(p) { // texto del problema, o '' si todo está bien
  if (!p || p.version !== VERSION) return 'El texto de las autorizaciones cambió. Recarga la página e inténtalo de nuevo.';
  if (p.datos !== true || p.terceros !== true) return 'Para guardar tu foto necesitamos tu autorización.';
  if (typeof p.menor !== 'boolean') return 'Cuéntanos si en la foto sale un niño, niña o adolescente.';
  if (p.menor && p.menores !== true) return 'Falta la autorización del padre, madre o representante legal.';
  return '';
}
export function permisos(p) { // lo que se anota; sin respuesta no se inventa nada, y con un menor la IA siempre queda en no
  const r = { datos: true, terceros: true }; if (p.menor) r.menores = true;
  if (typeof p.ia === 'boolean') r.ia = p.menor ? false : p.ia; if (typeof p.publicar === 'boolean') r.publicar = p.publicar; return r;
}
export async function recibir(bytes, p, casa) { // casa: { permitido, guardar, registrar, quitar }
  const mal = revisar(p); if (mal) return { estado: 400, error: mal };
  if (bytes.length > MAXIMO) return { estado: 413, error: 'La foto es muy pesada.' };
  const foto = limpiarJpeg(bytes); if (!foto) return { estado: 400, error: 'No pudimos leer esa foto.' };
  if (!await casa.permitido()) return { estado: 429, error: 'Recibimos muchas fotos seguidas. Inténtalo más tarde.' };
  const r = radicado(), ruta = crypto.randomUUID() + '.jpg';
  await casa.guardar(ruta, foto);
  try { await casa.registrar(r, ruta, VERSION, p.menor, permisos(p)); } catch (e) { await casa.quitar(ruta); throw e; } // sin constancia no queda foto
  return { estado: 200, radicado: r };
}
export async function borrar(casa, dry) { // primero se borra el archivo y después se anota; si falla, se reintenta al día siguiente
  const v = (await casa.estado()).filter((f) => f.vencida), r = { vencidas: v.length, borradas: 0, fallas: 0 };
  if (!dry) for (const f of v) try { await casa.quitar(f.ruta); await casa.anotar(f.radicado, f.situacion); r.borradas++; } catch { r.fallas++; }
  return r;
}
