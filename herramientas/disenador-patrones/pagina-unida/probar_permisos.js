// Pruebas de las autorizaciones de «Tu amigurumi en 3D» (lista de Jennifer, 29-dic-2026).
// Uso: node probar_permisos.js http://localhost:8125/ foto.jpg   (la foto de prueba, sin personas reales)
const { chromium } = require('playwright'); const [, , URL_, FOTO] = process.argv; let mal = 0; const ok = (c, t) => { console.log((c ? 'bien  ' : 'MAL   ') + t); if (!c) mal++; };
(async () => {
  const b = await chromium.launch();
  const abre = async ia => {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.setDefaultTimeout(8000); p.on('pageerror', e => ok(0, e.message)); p.fuera = []; p.on('request', r => { if (r.method() !== 'GET' || !/^(blob:|data:)/.test(r.url()) && new URL(r.url()).origin !== new URL(URL_).origin) p.fuera.push(r.url()); });
    if (ia) await p.route(URL_, async r => { const x = await r.fetch(); r.fulfill({ response: x, body: (await x.text()).replace('data-marca=', 'data-ia="si" data-marca=') }); });
    await p.goto(URL_); await p.click('#empezar'); return p;
  };
  const pedido = async p => { await p.click('#am-usar'); await p.waitForSelector('#am-msj', { state: 'attached' }); }, msj = p => p.evaluate(() => { const t = document.getElementById('am-msj').textContent; return decodeURIComponent(document.getElementById('am-wa').href.split('text=')[1]) === t ? t : 'EL ENLACE NO COINCIDE'; });
  const foto = async (p, o) => { await p.click('#am-con-foto'); if (!await p.isDisabled('#am-sigue')) ok(0, 'se puede seguir sin aceptar nada'); await p.check('#am-acepta'); await p.check(`[name="am-menor"][value="${o.menor ? 'si' : 'no'}"]`); if (o.menor) await p.check('#am-acepta-menor'); if (o.ia) await p.check('#am-acepta-ia'); const [f] = await Promise.all([p.waitForEvent('filechooser'), p.click('#am-sigue')]); await f.setFiles(FOTO); await p.waitForSelector('#am-vimos'); };
  await Promise.all([
    (async () => { const p = await abre(); await p.click('#am-yo'); await pedido(p); const t = await msj(p); ok(/Quiero cotizar/.test(t) && !/Autorización|Publicar/.test(t), 'pedido sin foto: sale sin pedir ninguna autorización'); ok(await p.isVisible('#am-wa'), 'la autorización opcional sin contestar no frena el pedido');
      await p.click('.am-publica summary'); for (const [v, r] of [['si', /terminado\*\n- Sí, autorizo/], ['no', /terminado\*\n- No autorizo/]]) { await p.check(`[name="am-publica"][value="${v}"]`); ok(r.test(await msj(p)) && await p.isVisible('#am-wa'), 'publicación «' + v + '»: queda en el mensaje y deja pedir'); } })(),
    (async () => { const p = await abre(); await foto(p, {}); await pedido(p); const t = await msj(p); ok(/datos personales: aceptada\n- Niño, niña o adolescente en la foto: no\n- Fecha: \d\d\/\d\d\/\d{4}, \d\d:\d\d\n- Texto: versión \S+/.test(t), 'foto de adultos: constancia con fecha, hora y versión'); ok(!/inteligencia/.test(t) && !await p.$('#am-acepta-ia'), 'inteligencia artificial apagada: no se pide ni se menciona'); ok(!p.fuera.length, 'la foto no sale del aparato (nada enviado): ' + p.fuera.join());
      await p.uncheck('#am-incluye'); ok(!/Autorización de la foto|foto de referencia/.test(await msj(p)), 'si decide no enviar la foto, el mensaje no la menciona'); await p.click('#am-yo'); await pedido(p); ok(!/Autorización de la foto/.test(await msj(p)), 'al quitar la foto se quita su autorización');
      await p.click('#am-con-foto'); ok(!await p.isChecked('#am-acepta') && !await p.$('[name="am-menor"]:checked') && await p.isDisabled('#am-sigue'), 'cada foto nueva pide autorización otra vez, sin nada marcado'); await p.click('#am-ahora-no'); ok(await p.isVisible('#am-usar') && !await p.isVisible('.am-permiso'), '«Ahora no» deja seguir sin foto'); })(),
    (async () => { const p = await abre(); await p.click('#am-con-foto'); await p.check('#am-acepta'); await p.check('[name="am-menor"][value="si"]'); ok(await p.isDisabled('#am-sigue'), 'menores: sin la autorización del representante no sigue'); await p.click('#am-ahora-no'); await foto(p, { menor: 1 }); await pedido(p); ok(/adolescente en la foto: sí\. Autoriza su padre, madre o representante legal/.test(await msj(p)), 'menores: constancia en el mensaje'); })(),
    ...[1, 0].map(async ia => { const p = await abre(true); await foto(p, { ia }); await pedido(p); ok(new RegExp('inteligencia artificial: ' + (ia ? '' : 'no ') + 'aceptada').test(await msj(p)), 'inteligencia artificial ' + (ia ? 'aceptada' : 'rechazada') + ' (casilla encendida solo para probar): queda escrito y deja pedir'); })
  ]);
  await b.close(); console.log(mal ? mal + ' MAL' : 'Todo bien'); process.exit(mal ? 1 : 0);
})();
