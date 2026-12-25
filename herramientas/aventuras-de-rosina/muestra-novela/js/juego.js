// Motor de la novela: pinta cada momento del capítulo. No guarda nada en el aparato (muestra).
import * as D from './dibujos-granja.js';
import {CAPITULO as H,CAPITULOS,ELENCO,TITULO} from './capitulo1.js';
import {dibujo} from '../sitio/dibujos.js';
import * as voz from '../sitio/voz.js';

const $=i=>document.getElementById(i),J=$('juego');
const inicial=()=>({v:'portada',i:0,r:-1,n:0,mal:0});
let e=inicial(),fondo='',arte='';

const alt={rosina:'Rosina, la ovejita',luna:'Luna, la conejita'};
const fig=x=>{
  const [k,p]=x.split(':');
  if(k==='rosina'||k==='luna')return `<div class="fig"><img src="${k}/${p}.webp" alt="${alt[k]}"></div>`;
  if(k==='nidia')return `<div class="fig">${D.gallina(p==='feliz')}</div>`;
  if(k==='nido')return `<div class="fig chico"><svg viewBox="-170 -40 380 130" role="img" aria-label="Un nido vacío">${D.nido(0,0,1)}</svg></div>`;
  if(k==='pollito')return `<div class="fig chico der">${D.pollito()}</div>`;
  if(k==='huevo')return `<div class="fig chico der huevo${e.n?' salta':''}">${D.huevo()}</div>`;
};
const tarjeta=(c,t)=>`<div class="labor">${t?`<h2>${t}</h2>`:''}${c}</div>`;

function escena(p){
  if(p.leccion)return tarjeta(p.dib==='ovillo'?D.ovillo():dibujo(p.dib),p.titulo);
  if(p.teje)return tarjeta(D.labor(e.n));
  if(p.larga)return tarjeta(D.larga(5+e.n*5));
  if('labor'in p){const s=D.labor(p.labor);return tarjeta(p.sinNumeros?s.replace(/<text[^>]*>\d+<\/text>/g,'').replace(/aria-label="[^"]*"/,'aria-label="Una cadeneta y un bucle en el gancho"'):s)}
  if(p.practica)return `<div class="labor"><fieldset class="lista">${p.lista.map((t,k)=>`<label for="paso${k}"><input type="checkbox" id="paso${k}">${t}</label>`).join('')}</fieldset></div>`;
  if(p.arma)return tarjeta(e.n?D.armado(e.n):D.larga(20));
  return p.a.map(fig).join('');
}
const CUENTA=['Una','Dos','Tres','Cuatro','Cinco'];
function frase(p){
  const o=p.o&&e.r>=0?p.o[e.r]:null;
  if(o)return o[1];
  if(p.teje&&e.n)return `¡${CUENTA[e.n-1]}! `+(e.n<p.teje?'Hilo por encima, y lo paso por el bucle.':'¡Lo lograste!');
  if(p.larga&&e.n)return e.n<3?`¡Ya son ${5+e.n*5}!`:'¡20 cadenetas! Una puntada a la vez, y mira todo lo que hay.';
  if(p.arma)return p.pasos[e.n];
  if(p.toca&&e.n)return p.luego;
  return p.t;
}
const boton=(t,fn,c='')=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.className=c;b.onclick=fn;$('acciones').append(b);return b};
const repinta=()=>{pinta(1);const b=$('acciones').querySelector('.sigue');b&&b.focus({preventScroll:true})};
const mueve=d=>{e.i+=d;e.r=-1;e.n=0;e.mal=0;pinta(1);scrollTo(0,0)};
const ve=(v)=>{voz.parar();e=Object.assign(inicial(),{v});pinta(1);scrollTo(0,0)};

function ponFondo(f){if(fondo!==f){fondo=f;$('fondo').innerHTML=D.FONDOS[f]()}}
function pagina(){
  ponFondo('granja');$('escena').innerHTML=arte='';
  if(e.v==='portada')$('pagina').innerHTML=`<div class="portada"><div class="duo"><img src="rosina/saludo.webp" alt="Rosina, la ovejita">${D.gallina(1)}</div><div class="placa"><h2>${TITULO}</h2><p>Capítulo 1. Nidia necesita a alguien que la ayude a tejer.</p><div class="botones"><button class="gordo" id="empieza">Empezar</button><button class="gordo claro" id="conoce">Conocer la granja</button></div></div></div>`;
  else $('pagina').innerHTML=`<div class="elenco"><h2 tabindex="-1">Los amigos de la granja</h2><ul>${ELENCO.map(([a,n,t,h,hn])=>`<li><div class="par">${a==='nidia'?D.gallina(1):D[a]()}${D[h]()}</div><h3>${n}</h3><p>${t} ${a==='huevoSolo'?`Adentro duerme <strong>${hn}</strong>.`:`Tejemos a <strong>${hn}</strong>.`}</p></li>`).join('')}</ul><button class="gordo" id="empieza">Empezar el capítulo 1</button></div>`;
  $('empieza').onclick=()=>ve('juego');if($('conoce'))$('conoce').onclick=()=>{ve('elenco');$('pagina').querySelector('h2').focus({preventScroll:true})};
}
function pinta(enfoca){
  J.dataset.vista=e.v;J.className='';
  if(e.v!=='juego')return pagina();
  $('pagina').innerHTML='';
  const p=H[e.i],op=p.o&&e.r>=0?p.o[e.r]:null;
  J.className=[p.leccion||p.practica||p.arma?'alto':'',p.fin?'final alto':''].join(' ').trim();
  ponFondo(p.f);
  const h=escena(p);
  if(h!==arte){arte=h;$('escena').innerHTML=h;$('escena').className=!p.leccion&&p.a&&p.a.filter(x=>/^(rosina|luna|nidia)/.test(x)).length>1?'dos-fig':''}
  $('prog').firstChild.style.width=(e.i+1)/H.length*100+'%';$('prog').setAttribute('aria-valuenow',Math.round((e.i+1)/H.length*100));
  const quien=op&&op[2]||p.q;$('nombre').textContent=quien;$('nombre').className=quien.toLowerCase();
  $('texto').textContent=frase(p);$('texto').className=p.leccion?'chico':'';
  const nota=p.adulto&&(!p.arma||e.n<3);
  $('extra').innerHTML=nota?`<details><summary>Para la persona adulta</summary><p>${p.adulto}</p></details>`:p.fin?`<ol class="caps">${CAPITULOS.map((c,k)=>`<li>${c}${k?' · muy pronto':' · listo'}</li>`).join('')}</ol>`:'';
  const A=$('acciones');A.innerHTML='';
  if(p.o&&!op){A.className=p.o.length===3?'tres':'dos';p.o.forEach((o,k)=>boton(o[0],()=>{e.r=k;if(o[3])e.mal++;pinta(1)}));}
  else{
    A.className='fila';
    boton('Volver',()=>{if(e.r>=0){e.r=-1;pinta(1)}else if(e.n){e.n--;pinta(1)}else if(e.i)mueve(-1);else ve('portada')},'atras');
    const mas=t=>boton(t,()=>{e.n++;repinta()},'sigue');
    if(op&&op[3]){
      if(e.mal>1)boton('Ver la respuesta',()=>{e.r=p.o.findIndex(o=>!o[3]);pinta(1)},'atras');
      boton('Probar otra vez',()=>{e.r=-1;pinta(1)},'sigue');
    }
    else if(p.teje&&e.n<p.teje)mas('Tejer una cadeneta');
    else if(p.larga&&e.n<3)mas('Tejer cinco más');
    else if(p.arma&&e.n<p.arma)mas(p.botones[e.n]);
    else if(p.toca&&!e.n)mas('Tocar el huevito');
    else if(p.practica){boton('Lo haré después',()=>mueve(1),'atras');boton('¡Lo hice!',()=>mueve(1),'sigue')}
    else if(p.fin)boton('Ver los amigos',()=>ve('elenco'),'sigue');
    else boton('Seguir',()=>mueve(1),'sigue');
  }
  if(enfoca){voz.parar();$('texto').focus({preventScroll:true})}
}
const decir=()=>{const p=H[e.i];voz.leer(e.r<0&&p.audio||frase(p))};
$('oir').onclick=decir;$('reinicia').onclick=()=>ve('portada');
voz.iniciar(ok=>{$('oir').hidden=!ok});

let m=null;
$('musica').onclick=()=>{const b=$('musica'),on=b.getAttribute('aria-pressed')!=='true';if(!m){m=new Audio('audio/musica-fondo.mp3');m.loop=true;m.volume=.25}
  b.setAttribute('aria-pressed',on);if(on)m.play().catch(()=>b.setAttribute('aria-pressed',false));else m.pause()};
document.addEventListener('visibilitychange',()=>{if(m&&document.hidden){m.pause();$('musica').setAttribute('aria-pressed',false)}});

const arranca=d=>{if(d&&d.v&&H[d.i])e=Object.assign(inicial(),d);pinta()};
const hot=window.claude&&window.claude.hot;
hot&&hot.snapshot&&hot.snapshot(()=>e);
hot&&hot.ready?hot.ready(arranca):arranca(hot&&hot.data);
