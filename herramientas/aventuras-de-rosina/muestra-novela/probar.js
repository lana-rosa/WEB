// node probar.js URL [CARPETA_DE_FOTOS] — recorre el capítulo completo en 3 tamaños a la vez, con y sin errores en las respuestas.
const {chromium}=require('playwright');const [,,URL,F]=process.argv;
(async()=>{const b=await chromium.launch();let mal=0;
const uno=async([w,h,red])=>{const c=await b.newContext({viewport:{width:w,height:h},reducedMotion:red?'reduce':'no-preference'}),p=await c.newPage(),er=[],fuera=new Set();
 p.on('pageerror',e=>er.push(e.message));p.on('console',m=>m.type()==='error'&&er.push(m.text()));p.on('response',r=>r.status()>399&&er.push(r.url()));p.on('request',r=>{if(!r.url().startsWith(URL)&&!r.url().startsWith('data:'))fuera.add(r.url())});
 await p.goto(URL);await p.waitForTimeout(500);let k=0;const avisos=[],voces=[];
 await p.evaluate(()=>{window.V=[];addEventListener('rosina-voz',x=>V.push(x.detail.grabado))});
 const foto=async n=>{await p.waitForTimeout(60);const m=await p.evaluate(()=>{const r=document.querySelector('#acciones');const im=[...document.images].filter(i=>!i.complete||!i.naturalWidth).length;return [document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight,im]});
  // cada figura debe verse completa: con tamaño y dentro de la ventana
  const f=await p.evaluate(()=>[...document.querySelectorAll('#escena .fig>*,#escena .labor')].filter(x=>{const r=x.getBoundingClientRect();return r.height<60||r.width<60||r.top+scrollY<40||r.left<-25||r.right>innerWidth+25||(!document.querySelector('#juego').className&&r.bottom>document.querySelector('#caja').getBoundingClientRect().top+30)}).length);
  if(f)avisos.push(n+' FIGURA MAL '+f);
  if(m[0]>0)avisos.push(n+' ancho +'+m[0]);if(m[2])avisos.push(n+' imagen sin cargar');if(m[1]>0)avisos.push(n+' baja '+m[1]);if(F)await p.screenshot({path:`${F}/${w}-${String(k).padStart(2,'0')}.png`,fullPage:true});k++};
 const B=t=>p.getByRole('button',{name:t,exact:true});
 await foto('portada');await B('Conocer la granja').click();await foto('elenco');await B('Empezar el capítulo 1').click();
 let ver=0;for(let g=0;g<150;g++){const t=(await p.textContent('#texto')).slice(0,26);await foto(t);
  if(/^(Prepara|Busca|Cruza|Pasa el g|Sostén|Toma la|Repite|Hola… M|La cadeneta de Luna|¿Qué haces)/.test(t)){await p.click('#oir').catch(()=>{});}
  if(await B('Ver los amigos').count())break;
  if(await p.locator('.lista input').count())for(const x of await p.locator('.lista input').all())await x.check();
  if(await p.locator('#acciones.fila').count()){if(await B('Ver la respuesta').count()){await B('Ver la respuesta').click();ver++}else await p.click('#acciones .sigue')}
  else{const eq=await p.locator('#acciones button').allTextContents();const x=eq.findIndex(t=>/^(Saco|7$|Jalar)/.test(t));await p.locator('#acciones button').nth(Math.max(0,x)).click();}}
 const fin=await B('Ver los amigos').count();voces.push(...await p.evaluate(()=>V));
 // teclado: portada → Empezar → avanzar con Enter
 await p.click('#reinicia');await p.focus('#empieza');await p.keyboard.press('Enter');await p.keyboard.press('Tab');await p.keyboard.press('Tab');await p.keyboard.press('Enter');const tec=(await p.textContent('#texto')).startsWith('Pero escucha');
 const guarda=await p.evaluate(()=>localStorage.length+sessionStorage.length+document.cookie.length);
 const ok=fin&&!er.length&&!fuera.size&&tec&&!guarda&&!avisos.some(a=>/ ancho \+| imagen sin|FIGURA/.test(a));if(!ok)mal++;
 console.log(`${w}x${h} ${ok?'BIEN':'FALLA'} · ${k} pantallas · llegó al final ${!!fin} · «ver la respuesta» ${ver} · teclado ${tec} · guardado ${guarda} · voz grabada ${voces.filter(Boolean).length}/${voces.length} · fuera ${[...fuera]} · errores ${er} · avisos ${avisos.join(' | ')}`);await c.close()};
await Promise.all([[390,844,0],[1280,800,0],[360,640,1]].map(uno));await b.close();process.exit(mal?1:0)})()
