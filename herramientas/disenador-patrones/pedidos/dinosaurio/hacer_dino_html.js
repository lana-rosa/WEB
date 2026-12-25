const PL=require(process.cwd()+'/plantilla.js');const fs=require('fs');
const r=PL.dinosaurioDePie({alto:30,principal:'VERDE',panza:'AMARILLO CLARO',borde:'VERDE LIMÓN',cresta:'AMARILLO',blanco:'BLANCO'},{pb4:6,v4:4.5});
const C={'VERDE':['#1f7a2e','#fff'],'VERDE LIMÓN':['#8bc34a','#222'],'AMARILLO CLARO':['#f3e98a','#222'],'AMARILLO':['#f5c518','#222'],'BLANCO':['#fff','#222']};
const esc=t=>String(t).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const tag=c=>C[c]?`<b class=t style='background:${C[c][0]};color:${C[c][1]}'>${c}</b> `:'';
// verificación de cuentas
let errores=0;
r.piezas.forEach(p=>{let prev=null;p.res.vueltas.forEach(v=>{const ent=v.ops.reduce((a,o)=>a+(o==='dism'?2:1),0),sal=v.ops.reduce((a,o)=>a+(o==='aum'?2:1),0);if(v.v>1&&(ent!==prev||sal!==v.n)&&!['panza','hojas','cresta'].includes(p.parte))errores++;prev=v.n;});});
// agrupar vueltas iguales seguidas
const filas=p=>{const o=[];p.res.vueltas.forEach(v=>{let t=v.tramos.map(b=>tag(b.color)+esc(b.texto)).join(' · ');if(v.v===1&&!['panza','hojas','hocico'].includes(p.parte))t=t.replace('6 pb','6 pb en anillo mágico');const u=o[o.length-1];if(u&&u.t===t&&u.n===v.n&&u.b===v.v-1){u.b=v.v;}else o.push({a:v.v,b:v.v,n:v.n,t});});
 return o.map(f=>`<tr><th>${p.parte==='hojas'?(f.a===1?'Lados':'Centro'):'V'+f.a+(f.b>f.a?' a V'+f.b:'')}</th><td class=n>${p.parte==='hojas'?'—':'('+f.n+')'}</td><td>${f.t}</td></tr>`).join('\n');};
const css=fs.readFileSync(process.argv[2],'utf8').split('<style>')[1].split('</style>')[0];
let h=`<!doctype html><html lang=es><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Dinosaurio verde 30 cm chenille v15</title><style>${css}</style></head><body>
<h1>Dinosaurio verde · 30 cm · chenille · versión 15</h1>
<div class='caja' style='background:#FFF4D6'><b>Versión 15 (22 de diciembre). Reemplaza la 14 y las anteriores:</b><br>
• <b>Tamaño corregido:</b> unos 30 cm de alto, <b>contando la cresta</b> (la versión 14 quedaba más pequeña).<br>
• <b>Cabeza y cuerpo</b> más altos y delgados, en una sola pieza de 39 vueltas.<br>
• <b>Panza</b> más angosta y larga, de la medida de la barriga.<br>
• <b>Piernas nuevas:</b> más largas, con 3 deditos tejidos, talón que dobla bien el pie y muslo cerrado que se cose de lado.<br>
• <b>Cola</b> un poco más pequeña, para que no lo tire hacia atrás.<br>
• <b>Cresta en una sola tira seguida</b>, de la frente a la cola (pb, mpa, pa, mpa, pb, pd y se repite).</div>
<p>Diseño de Lana Rosa a partir de la ilustración del cliente (personaje propio del cliente). De pie, con barriga, panza amarilla, cresta de ondas y cola con hojitas. Un brazo en la cintura y el otro levantado.</p>
<div class=caja><b>Materiales:</b> chenille verde oscuro, verde limón, amarillo, amarillo claro y blanco; hilo delgado amarillo, verde oscuro y mostaza para bordar; 2 ojos de seguridad café de 18 mm; relleno; círculos de cartón o plástico para la base del cuerpo y las suelas; alambre forrado para los brazos (solo si no es para niños pequeños); aguja lanera.<br>
<b>Abreviaturas:</b> cad: cadeneta · pd: punto deslizado · pb: punto bajo · mpa: medio punto alto · pa: punto alto · aum: aumento · dism: disminución.<br>
<b>Tu muestra:</b> 6 pb y 4,5 vueltas en 4 cm con el chenille. Si tu muestra cambia, cambia el tamaño.<br>
<b>Tamaño:</b> unos 30 cm, con la cresta. <b>Medidas aproximadas:</b> cambian si tejes más apretado o más flojo. <b>Mide con la regla:</b> al terminar la V5, la coronilla aplanada debe medir unos 12 cm de lado a lado; al terminar la V31, el cuerpo aplanado unos 18 cm (unos 11,5 cm de ancho ya relleno).</div>
<div class=caja><b>Cómo leer cada vuelta:</b> un solo marcador, al final de cada vuelta; cada vuelta se cuenta desde su primer punto.<br><b>Cambio de color (la forma sencilla):</b> el último lazo del punto anterior se hace con el color nuevo.<br>Los detalles finos (sonrisa, medialuna, pecas, «S» de la panza) se bordan con hilo delgado.</div>
`;
r.piezas.forEach(p=>{h+=`<h2>${esc(p.nombre)}${p.cantidad>1?' ('+p.cantidad+')':''}</h2><p>${esc(p.nota||'')}</p><table>\n${filas(p)}\n</table>\n`;});
h+='<h2>Armado</h2><ul>'+r.armado.map(a=>'<li>'+esc(a)+'</li>').join('')+'</ul>';
h+=`<p style='color:#888'>Lana Rosa Crochet · patrón para uso del taller.</p></body></html>`;
fs.writeFileSync(process.argv[3],h);console.log('errores de cuentas',errores);
