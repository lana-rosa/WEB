/* Arma la hoja para tejer (HTML y PDF) con las mismas cuentas de base.js. */
'use strict';
const fs = require('fs'), path = require('path');
module.exports = async OUT => {
  const { PIEZAS, VOLANTE, ATRAS, HEX, medidas } = require('./base.js');
  const foto = n => '<img alt="' + n + '" src="data:image/jpeg;base64,' + fs.readFileSync(path.join(OUT, n + '.jpg')).toString('base64') + '">';
  const chip = c => '<b style="background:' + HEX[c] + ';color:' + (c === 'PIEL' || c === 'MEDIAS' ? '#2b2b30' : '#fff') + '">' + (c === 'MEDIAS' ? 'BLANCO' : c) + '</b> ';
  const fila = (v, n, t) => '<tr><th>' + v + '</th><td class=n>(' + n + ')</td><td>' + t + '</td></tr>';
  const tabla = k => '<h2>' + PIEZAS[k].nombre + '</h2><table>' + PIEZAS[k].v.map(x => fila('V' + x.de + (x.a > x.de ? ' a V' + x.a : ''), x[3], chip(x[1]) + x[2] + (x[4] ? '<br><i>' + x[4] + '</i>' : ''))).join('') + '</table>';
  const cm = x => String(x).replace('.', ',');
  let n = 0; const vol = VOLANTE.map(x => fila('V' + (++n), x[2], chip('VESTIDO') + x[1])).join('');
  const html = `<!doctype html><html lang=es><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Base cabezona Lana Rosa v1</title><style>
body{font-family:'Hanken Grotesk',system-ui,sans-serif;color:#2b2b30;background:#fff;max-width:860px;margin:0 auto;padding:16px;line-height:1.45}h1,h2{color:#c93079}h1{margin-bottom:4px}h2{border-bottom:2px solid #FBE4EF;padding-bottom:4px;margin-top:26px}.caja{background:#FBE4EF;border-radius:12px;padding:12px 16px;margin:12px 0}
table{border-collapse:collapse;width:100%}tr{border-bottom:1px solid #eee}th{text-align:left;padding:6px 6px 6px 0;white-space:nowrap;vertical-align:top}td{padding:6px;vertical-align:top}td.n{color:#777}td b{border:1px solid #bbb;border-radius:4px;padding:0 4px;font-size:.85em}i{color:#555}.fotos{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.fotos img{width:100%;border-radius:12px}li{margin:5px 0}@media(max-width:600px){.fotos{grid-template-columns:1fr 1fr}}@media print{tr,.caja,.fotos,li{break-inside:avoid}h2{break-after:avoid}}</style></head><body>
<h1>Base cabezona Lana Rosa · versión 1</h1><p>Diseño propio de Lana Rosa: niña con dos moñitos y vestido con volante. <b>Todavía no se ha tejido:</b> las fotos son el dibujo 3D hecho con estas mismas cuentas.</p>
<div class=fotos>${foto('frente')}${foto('tres-cuartos')}${foto('atras')}${foto('base')}</div>
<div class=caja><b>Medidas aproximadas:</b> ${cm(medidas.sinMonos)} cm de alto sin los moñitos y ${cm(medidas.alto)} cm con ellos; cabeza de ${cm(medidas.cabeza)} cm de ancho; base de ${cm(medidas.base)} cm.<br><b>Muestra:</b> macramé Miratex, aguja 2,5 mm, 10 puntos por 10 vueltas en 4 cm.<br><b>Tiempo estimado:</b> unos ${Math.round(medidas.puntos / 60)} minutos de solo tejido (${medidas.puntos} puntos, a 1 segundo por punto), sin rellenar ni coser. Se corrige con tu tiempo real.<br><b>Hilo:</b> pendiente; pésalo al terminar.</div>
<div class=caja><b>Materiales:</b> hilo piel, fucsia, blanco, morado y café; ojos de seguridad de 9 mm (bordados si es para un menor de 3 años); hilo rosado para la boca; relleno; marcador y aguja lanera.</div>
<p><b>Abreviaturas:</b> am anillo mágico · pb punto bajo · aum aumento · dism disminución · pa punto alto · cad cadena · V vuelta · (n) puntos al terminar la vuelta.</p>
<p>Se teje en espiral, con un marcador en el primer punto de cada vuelta. El comienzo de la vuelta va en el centro de atrás. <b>Cambio de color:</b> el último lazo del punto anterior se hace con el color nuevo.</p>
${tabla('muneca')}
<div class=caja><b>Para que el filo quede marcado:</b> pasa una hebra morada con puntadas pequeñas entre la V33 y la V34, sin apretar. La base debe quedar plana sobre la mesa.</div>
<h2>Volante del vestido</h2><p>Con la muñeca en la misma posición en que la tejiste, une el fucsia por el centro de atrás, en las hebras libres de la V28 (42 puntos).</p><table>${vol}</table>
${tabla('brazo')}<p>No lleva relleno. Aplana la abertura y ciérrala con 3 pb tomando las dos capas. Deja hebra para coser.</p>
${tabla('gorrito')}<p><b>Parte de atrás, en filas:</b> al terminar la V13 haz 1 cad, gira y teje 36 pb de regreso. Quedan 18 puntos libres: ese espacio es la cara. Repite hasta completar ${ATRAS.filas} filas de ${ATRAS.puntos} pb, con 1 cad y giro al comenzar cada una. Deja hebra larga para coser.</p>
${tabla('mono')}<p>Rellena un poco y deja hebra para coser.</p>
<h2>Armado</h2><ol>
<li><b>Ojos:</b> entre la V15 y la V16 de la cabeza, uno entre los puntos 20 y 21 y el otro entre los puntos 28 y 29. Quedan 8 puntos entre los dos. Ponlos antes de cerrar el cuello.</li>
<li><b>Cabello:</b> pon el gorrito con el espacio libre al frente. El borde queda sobre la V13 de la cabeza. Sujétalo con alfileres y cose todo el borde.</li>
<li><b>Moñitos:</b> uno a cada lado, sobre las V4 a V6 del cabello, a la misma altura.</li>
<li><b>Brazos:</b> uno a cada lado, entre la V23 y la V24 del cuerpo.</li>
<li><b>Cara:</b> boca rosada pequeña entre los ojos, una vuelta y media más abajo; un poquito de rubor debajo de cada ojo.</li></ol>
<div class=caja><b>Anota al tejerla:</b><br>Cabeza en la V16, aplanada: ______ cm &nbsp; · &nbsp; Alto sin moñitos: ______ cm<br>¿Se para sola? ______ &nbsp; · &nbsp; ¿El cuello aguanta la cabeza? ______<br>Hilo gastado: ______ g &nbsp; · &nbsp; Tiempo tejiendo: ______ &nbsp; · &nbsp; Tiempo cosiendo: ______</div>
</body></html>`;
  const f = path.join(OUT, 'base-cabezona-v1.html'); fs.writeFileSync(f, html);
  const b = await require('playwright').chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 } });
  await p.goto('file://' + path.resolve(f)); if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) throw Error('se desborda en celular');
  await p.pdf({ path: f.replace('.html', '.pdf'), format: 'Letter', printBackground: true, margin: { top: '12mm', bottom: '12mm', left: '10mm', right: '10mm' } }); await b.close();
};
