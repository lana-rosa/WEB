// Personajes, fondos y labores de «Rosina y la granja tejida». Todo es SVG hecho en código (sin generador de imágenes).
const L='#7a4a3e'; // línea de los dibujos

/* ---------- dibujos ---------- */
const puntadas=(id,c,o=.5)=>`<pattern id="${id}" width="18" height="15" patternUnits="userSpaceOnUse"><path d="M2 2l7 9 7-9" fill="none" stroke="${c}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/></pattern>`;
const eslabon=(x,y,a,b,s=1,g=0)=>{const d='M11-14L0 0L11 14';return `<g transform="translate(${x} ${y}) rotate(${g}) scale(${s})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="${a}" stroke-width="12"/><path d="${d}" stroke="${b}" stroke-width="8"/></g>`};

export const gallina=(feliz)=>{
  const ojo=x=>feliz?`<path d="M${x-13} 122q13-17 26 0" fill="none" stroke="#2b1a1c" stroke-width="6" stroke-linecap="round"/>`
   :`<ellipse cx="${x}" cy="121" rx="12" ry="15" fill="#2b1a1c"/><circle cx="${x+4}" cy="116" r="4.500" fill="#fff"/><circle cx="${x-4}" cy="127" r="2.500" fill="#fff"/>`;
  const cejas=feliz?'':`<path d="M108 99q12-13 27-14M212 99q-12-13-27-14" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round"/><path d="M213 141c7 11 9 15 9 20a9 9 0 0 1-18 0c0-5 2-9 9-20z" fill="#9fd8f7" stroke="#4c9cc9" stroke-width="3"/>`;
  const alaI=feliz?'M70 214C34 196 14 164 16 134c30 2 66 26 78 54z':'M76 196C44 214 34 258 48 294c26-8 48-34 50-66z';
  const alaD=feliz?'M250 214c36-18 56-50 54-80-30 2-66 26-78 54z':'M244 196c32 18 42 62 28 98-26-8-48-34-50-66z';
  return `<svg viewBox="0 0 320 370" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Nidia, la gallina tejida, ${feliz?'feliz':'triste'}"><defs>${puntadas('pc','#d9785a',.42)}${puntadas('pb','#e8c9a4',.8)}${puntadas('pm','#4fa98a',.6)}</defs>
  <ellipse cx="160" cy="360" rx="104" ry="9" fill="#0002"/>
  <g stroke="${L}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
  <path d="M236 250c26-34 62-38 70-26 2 12-12 20-20 22 14 4 18 16 10 24-10 8-40 10-58 2z" fill="#e58a68"/>
  <path d="M128 326v22m-18 6 18-10 18 10M192 326v22m-18 6 18-10 18 10" fill="none" stroke="#c97a1c" stroke-width="9"/>
  <path d="M126 58c-16-22 4-38 18-22 0-26 30-26 32-2 16-14 34 4 18 24z" fill="#cc1786"/>
  <path d="M160 46c48 0 76 34 78 78 2 34 34 62 34 122 0 58-48 90-112 90S48 304 48 246c0-60 32-88 34-122 2-44 30-78 78-78z" fill="#f4a98c"/></g>
  <path d="M160 46c48 0 76 34 78 78 2 34 34 62 34 122 0 58-48 90-112 90S48 304 48 246c0-60 32-88 34-122 2-44 30-78 78-78z" fill="url(#pc)"/>
  <ellipse cx="160" cy="268" rx="66" ry="58" fill="#fff1dc"/><ellipse cx="160" cy="268" rx="66" ry="58" fill="url(#pb)"/>
  <g stroke="${L}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
  <path d="${alaI}" fill="#ec8f6e"/><path d="${alaD}" fill="#ec8f6e"/>
  <path d="M88 172c40 26 104 26 144 0 8 8 10 18 8 26-44 28-116 28-160 0-2-8 0-18 8-26z" fill="#9adbc0"/>
  <path d="M196 206c14 12 26 34 24 54l-16-6-10 14c-10-16-12-40-10-58z" fill="#9adbc0"/></g>
  <path d="M88 172c40 26 104 26 144 0 8 8 10 18 8 26-44 28-116 28-160 0-2-8 0-18 8-26z" fill="url(#pm)"/>
  ${ojo(122)}${ojo(198)}${cejas}
  <ellipse cx="103" cy="146" rx="13" ry="9" fill="#f07c86" opacity=".6"/><ellipse cx="217" cy="146" rx="13" ry="9" fill="#f07c86" opacity="${feliz?.6:0}"/>
  ${feliz?`<path d="M142 136q18-14 36 0l-18 12z" fill="#ffc044" stroke="${L}" stroke-width="4" stroke-linejoin="round"/><path d="M147 141q13 26 26 0l-13 8z" fill="#c9405f" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>`
   :`<path d="M142 142q18-18 36 0l-18 18z" fill="#ffc044" stroke="${L}" stroke-width="4" stroke-linejoin="round"/><path d="M147 143q13-7 26 0" fill="none" stroke="${L}" stroke-width="3"/>`}
  </svg>`};

/* pollito de cadeneta: una sola cadeneta enrollada en espiral */
const espiral=(parte,carton)=>{
  let s='',a=0,r=10;const pts=[];
  while(r<66){pts.push([110+r*Math.cos(a),112+r*Math.sin(a),a*180/Math.PI+90]);a+=13.5/r;r=10+a*3.5}
  const v=pts.slice(0,Math.ceil(pts.length*parte)),u=v[v.length-1];
  if(parte<1)s+=`<path d="M${u[0]} ${u[1]}q30 40 90 56" fill="none" stroke="#d99a00" stroke-width="10" stroke-linecap="round"/><path d="M${u[0]} ${u[1]}q30 40 90 56" fill="none" stroke="#ffd95a" stroke-width="6" stroke-linecap="round"/>`;
  v.reverse().forEach(p=>s+=eslabon(p[0],p[1],'#d99a00','#ffd95a',.6,p[2]));
  return (carton?'<circle cx="110" cy="112" r="68" fill="#f3bd2b"/>':'')+s;
};
export const PATAS='<path d="M90 182v18m-12 5 12-7 12 7M130 182v18m-12 5 12-7 12 7" fill="none" stroke="#e07f12" stroke-width="7" stroke-linecap="round"/><path d="M104 40c-10-18 0-28 6-14 4-18 18-12 10 12" fill="#ffd95a" stroke="#d99a00" stroke-width="4" stroke-linejoin="round"/>';
const carita=(x=110,y=112)=>`<g transform="translate(${x-110} ${y-112})"><circle cx="84" cy="100" r="9" fill="#2b1a1c"/><circle cx="87" cy="96" r="3" fill="#fff"/><circle cx="136" cy="100" r="9" fill="#2b1a1c"/><circle cx="139" cy="96" r="3" fill="#fff"/><path d="M97 112h26l-13 15z" fill="#ff9238" stroke="${L}" stroke-width="3.500" stroke-linejoin="round"/><circle cx="70" cy="118" r="8" fill="#f07c86" opacity=".7"/><circle cx="150" cy="118" r="8" fill="#f07c86" opacity=".7"/></g>`;
export const pollito=()=>`<svg viewBox="0 0 220 220" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Espiral, un pollito hecho con una cadeneta enrollada"><ellipse cx="110" cy="208" rx="56" ry="7" fill="#0002"/>${PATAS}${espiral(1,1)}${carita()}</svg>`;
/* armado en 3 pasos: enrollar, pegar en cartón, dibujar la cara */
export const armado=n=>`<svg viewBox="-90 0 400 220" role="img" aria-label="${['La cadeneta lista para enrollar','La cadeneta enrollada como un caracol','El caracol pegado sobre un círculo de cartón amarillo','El pollito con ojos, pico y patitas'][n]}">${n===0?espiral(.16):n===1?espiral(1):n===2?'<circle cx="110" cy="112" r="86" fill="#e2bf8f" stroke="#a97c46" stroke-width="5"/>'+espiral(1,1):PATAS+espiral(1,1)+carita()}</svg>`;

export const labor=n=>{
  const paso=46,fin=300;let s='';
  for(let i=0;i<n;i++){const x=fin-(n-i)*paso;s+=eslabon(x,92,'#d99a00','#ffd95a',1.7)+`<text x="${x+10}" y="152" text-anchor="middle" font-size="22" font-weight="800" fill="#8a5a00">${i+1}</text>`}
  const x0=fin-n*paso;
  return `<svg viewBox="0 0 560 180" role="img" aria-label="${n?`Una cadeneta de ${n}, y un bucle en el gancho`:'El nudo inicial con un bucle en el gancho'}">
  <path d="M${x0-6} 92q-22 2-26 24t-16 34" fill="none" stroke="#d99a00" stroke-width="13" stroke-linecap="round"/><path d="M${x0-6} 92q-22 2-26 24t-16 34" fill="none" stroke="#ffd95a" stroke-width="9" stroke-linecap="round"/>
  ${n?'':'<circle cx="298" cy="92" r="13" fill="#ffd95a" stroke="#d99a00" stroke-width="3"/>'}
  ${s}<path d="M318 112Q360 160 450 152T560 160" fill="none" stroke="#d99a00" stroke-width="13"/><path d="M318 112Q360 160 450 152T560 160" fill="none" stroke="#ffd95a" stroke-width="9"/>
  <image href="implementos/gancho.webp" x="296" y="68" width="250" height="46" preserveAspectRatio="none"/>
  <ellipse cx="322" cy="92" rx="15" ry="27" fill="none" stroke="#d99a00" stroke-width="12"/><ellipse cx="322" cy="92" rx="15" ry="27" fill="none" stroke="#ffd95a" stroke-width="8"/>
  <text x="322" y="40" text-anchor="middle" font-size="19" font-weight="700" fill="#3a2a2e">bucle del gancho</text></svg>`};

const nube=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 40c-26 0-26-34 0-34C8-22 48-22 58 2c26-10 46 38 10 38z" fill="#fff"/>`;
const cerca=(y,c,d)=>{let s='';for(let x=-10;x<1220;x+=74)s+=`<rect x="${x}" y="${y-54}" width="22" height="104" rx="11" fill="${c}" stroke="${d}" stroke-width="4"/>`;return `<path d="M0 ${y-22}H1200M0 ${y+14}H1200" stroke="${d}" stroke-width="19"/><path d="M0 ${y-22}H1200M0 ${y+14}H1200" stroke="${c}" stroke-width="12"/>${s}`};
const flor=(x,y,c)=>`<g transform="translate(${x} ${y})"><path d="M0 0v34" stroke="#4d8f55" stroke-width="6" stroke-linecap="round"/>${[0,72,144,216,288].map(g=>`<circle r="10" cy="-11" transform="rotate(${g})" fill="${c}"/>`).join('')}<circle r="7" fill="#ffd95a"/></g>`;
export const nido=(x,y,s)=>{let t='';for(let f=0;f<4;f++)for(let i=0;i<11-f;i++)t+=`<path d="M${-150+f*14+i*30} ${f*20}q15 16 30 0" fill="none" stroke="${f%2?'#e3b06b':'#c98d47'}" stroke-width="15" stroke-linecap="round"/>`;return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="14" cy="-4" rx="168" ry="30" fill="#8d5c2b"/><ellipse cx="14" cy="-2" rx="140" ry="19" fill="#6d441d"/>${t}</g>`};
export const FONDOS={
granja:()=>`<defs><linearGradient id="ci" x2="0" y2="1"><stop stop-color="#a9dcf3"/><stop offset="1" stop-color="#fdeedd"/></linearGradient>${puntadas('pv','#6fae70',.45)}${puntadas('pv2','#8cc487',.5)}</defs>
 <rect width="1200" height="900" fill="url(#ci)"/><circle cx="960" cy="170" r="62" fill="#ffe08a"/>${nube(200,150,1.4)}${nube(690,110,1.1)}
 <path d="M0 430Q240 300 520 400T1200 340V900H0z" fill="#bfe0b0"/>
 <path d="M0 500Q300 400 640 480T1200 450V900H0z" fill="#a4d19c"/><path d="M0 500Q300 400 640 480T1200 450V900H0z" fill="url(#pv2)"/>
 <g transform="translate(600 392)"><path d="M150 40c60 10 70 70 150 60" fill="none" stroke="#e0679f" stroke-width="12" stroke-linecap="round"/><circle r="152" fill="#f49ac4" stroke="#b8407c" stroke-width="6"/><g fill="none" stroke="#d9629f" stroke-width="9" stroke-linecap="round"><path d="M-138-50Q-20-150 118-88M-148 0Q-20-110 142-40M-146 44Q-10-60 150 14M-60-136Q40-40 60 136M-104-108Q-6-10 8 148M-10-148Q90-60 108 100"/></g><path d="M-56 152V44a56 56 0 0 1 112 0v108z" fill="#8a5a3a" stroke="#5e3a22" stroke-width="6"/><path d="M0-12V152M-56 70H56" stroke="#5e3a22" stroke-width="5"/><circle cy="-66" r="30" fill="#fff3d6" stroke="#5e3a22" stroke-width="6"/><path d="M0-96v60M-30-66h60" stroke="#5e3a22" stroke-width="5"/></g>
 ${cerca(560,'#fff6ea','#cda98a')}
 <path d="M0 590Q400 550 800 590T1200 580V900H0z" fill="#8dc48a"/><path d="M0 590Q400 550 800 590T1200 580V900H0z" fill="url(#pv)"/>${flor(120,650,'#fff')}${flor(400,690,'#f49ac4')}${flor(850,680,'#fff')}${flor(1080,650,'#c9b6f2')}${flor(250,760,'#c9b6f2')}${flor(980,770,'#f49ac4')}`,
nido:()=>{let t='';for(let x=0;x<1200;x+=100)t+=`<path d="M${x} 0V620" stroke="#dfae80" stroke-width="5"/>`;return `<rect width="1200" height="900" fill="#f0c79c"/>${t}
 <path d="M0 60H1200" stroke="#b97b4c" stroke-width="34"/><g><rect x="485" y="120" width="230" height="210" rx="115" fill="#bfe6f5" stroke="#b97b4c" stroke-width="16"/><path d="M492 280q100-60 216 0v-6a108 50 0 0 1-108 50 108 50 0 0 1-108-44z" fill="#a4d19c"/><path d="M600 120v210M485 225h230" stroke="#b97b4c" stroke-width="10"/></g>
 <path d="M440 260 760 260 1010 620H190z" fill="#fff3cf" opacity=".5"/>
 <rect y="600" width="1200" height="300" fill="#c98f5f"/><path d="M0 604H1200" stroke="#9d6a40" stroke-width="8"/>
 <g fill="none" stroke="#eac06f" stroke-width="8" stroke-linecap="round"><path d="M120 660l60 14M210 690l50-16M960 670l66 10M1050 700l40-18M560 720l56 8"/></g>`},
mesa:()=>{let t='';for(let x=0;x<1200;x+=75)t+=`<circle cx="${x+37}" cy="600" r="38" fill="#fff"/>`;return `<rect width="1200" height="900" fill="#e4dcfb"/><g fill="#d3c8f5">${[...Array(40)].map((_,i)=>`<circle cx="${60+i%10*120+(i/10&1)*60}" cy="${70+(i/10|0)*120}" r="9"/>`).join('')}</g>
 <rect y="560" width="1200" height="340" fill="#f49ac4"/>${t}`}
};


export const huevo=()=>`<svg viewBox="-170 -150 470 245" role="img" aria-label="Un huevito dormido en el nido y el pollito al lado"><defs>${puntadas('ph','#d3a7e6',.7)}</defs><g transform="translate(14 -58)"><path d="M0-82c38 0 56 50 56 84a56 56 0 0 1-112 0c0-34 18-84 56-84z" fill="#f3e6fb" stroke="${L}" stroke-width="5"/><path d="M0-82c38 0 56 50 56 84a56 56 0 0 1-112 0c0-34 18-84 56-84z" fill="url(#ph)"/><path d="M-30 0q9 9 18 0M12 0q9 9 18 0" fill="none" stroke="#2b1a1c" stroke-width="5" stroke-linecap="round"/></g>${nido(0,0,1)}<g transform="translate(172 -40) scale(.62)">${pollito().replace('<svg','<svg width="220" height="220"')}</g></svg>`;

/* cadeneta larga en dos renglones de 10, para contar de cinco en cinco */
export const larga=n=>{let s='';for(let i=0;i<n;i++){const f=i/10|0,x=30+(i%10)*51,y=52+f*84;s+=eslabon(x,y,'#d99a00','#ffd95a',1.35);if((i+1)%5===0)s+=`<text x="${x+8}" y="${y+46}" text-anchor="middle" font-size="22" font-weight="800" fill="#7a4f00">${i+1}</text>`}
  return `<svg viewBox="0 0 560 190" role="img" aria-label="Una cadeneta de ${n}">${s}</svg>`};
/* ovillo amarillo con la cola */
export const ovillo=()=>`<svg viewBox="0 0 330 200" role="img" aria-label="Un ovillo amarillo con la cola suelta"><path d="M196 150c40 30 60-14 104 16" fill="none" stroke="#d99a00" stroke-width="12" stroke-linecap="round"/><path d="M196 150c40 30 60-14 104 16" fill="none" stroke="#ffd95a" stroke-width="8" stroke-linecap="round"/><circle cx="140" cy="100" r="78" fill="#ffd95a" stroke="#d99a00" stroke-width="5"/><g fill="none" stroke="#e5ac18" stroke-width="7" stroke-linecap="round"><path d="M70 80Q130 20 200 62M64 106Q130 44 214 88M72 134Q140 70 216 114M108 32Q160 80 172 168M84 50Q140 100 142 176M88 156Q130 110 208 140"/></g><text x="270" y="140" text-anchor="middle" font-size="19" font-weight="700" fill="#3a2a2e">la cola</text></svg>`;

/* ---------- el elenco de la granja ---------- */
const P=(d,f,w=5)=>`<path d="${d}" fill="${f}" stroke="${L}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const ojos=(x1,x2,y,r=12)=>[x1,x2].map(x=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*1.25}" fill="#2b1a1c"/><circle cx="${x+r*.33}" cy="${y-r*.42}" r="${r*.37}" fill="#fff"/><circle cx="${x-r*.33}" cy="${y+r*.5}" r="${r*.2}" fill="#fff"/>`).join('');
const chapas=(x1,x2,y,r=13)=>[x1,x2].map(x=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.7}" fill="#f07c86" opacity=".6"/>`).join('');
const sonrisa=(x,y,w=14)=>`<path d="M${x-w} ${y}q${w} ${w} ${w*2} 0" fill="none" stroke="${L}" stroke-width="4.500" stroke-linecap="round"/>`;
const tejido=(d,f,pat)=>P(d,f)+`<path d="${d}" fill="url(#${pat})"/>`;
const svg=(quien,c,d='',vb='0 0 320 370')=>`<svg viewBox="${vb}" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${quien}"><defs>${d}</defs>${c}</svg>`;
const sombra='<ellipse cx="160" cy="360" rx="96" ry="9" fill="#0002"/>';

export const renata=()=>svg('Renata, la rana',`${sombra}
 ${P('M112 300v30M208 300v30','none',22)}<path d="M112 300v30M208 300v30" stroke="#b9c97c" stroke-width="13"/>
 ${P('M92 318h42v26c0 10-4 12-12 12H72c-8 0-10-16 6-20 10-2 14-8 14-18z','#8d6cc9')}${P('M228 318h-42v26c0 10 4 12 12 12h50c8 0 10-16-6-20-10-2-14-8-14-18z','#8d6cc9')}
 ${tejido('M160 176c62 0 88 40 88 84s-36 60-88 60-88-16-88-60 26-84 88-84z','#b9c97c','rp')}
 <ellipse cx="160" cy="262" rx="52" ry="44" fill="#fbf3d6"/>
 ${P('M84 222c-34 14-46 40-40 60 24 2 42-12 52-34z','#a8ba68')}${P('M236 222c34 14 46 40 40 60-24 2-42-12-52-34z','#a8ba68')}
 ${P('M88 92a34 34 0 1 1 60-6M172 86a34 34 0 1 1 60 6','#b9c97c')}
 ${tejido('M160 78c74 0 112 30 112 68s-48 62-112 62-112-24-112-62 38-68 112-68z','#b9c97c','rp')}
 <circle cx="114" cy="80" r="24" fill="#fffdf4"/><circle cx="206" cy="80" r="24" fill="#fffdf4"/>${ojos(114,206,82,13)}
 <path d="M102 152q58 44 116 0" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round"/>${chapas(82,238,150,15)}<path d="M152 132v2M168 132v2" stroke="${L}" stroke-width="6" stroke-linecap="round"/>`,puntadas('rp','#8a9d4c',.5));

const cuadro=(x,y,s,g,a,b)=>`<g transform="translate(${x} ${y}) rotate(${g}) scale(${s})"><rect x="-50" y="-50" width="100" height="100" rx="20" fill="${a}" stroke="${L}" stroke-width="5"/><rect x="-33" y="-33" width="66" height="66" rx="13" fill="#fff6e6"/><rect x="-22" y="-22" width="44" height="44" rx="9" fill="${b}"/><circle r="8" fill="#ffd95a"/><path d="M-41-26v52M41-26v52M-26-41h52M-26 41h52" stroke="#fff" stroke-width="4" stroke-dasharray="7 6" opacity=".8"/></g>`;
export const alina=()=>svg('Alina, la mariposa',`${sombra}
 ${cuadro(76,136,1.18,-14,'#f49ac4','#93c7f9')}${cuadro(244,136,1.18,14,'#93c7f9','#f49ac4')}${cuadro(92,244,.86,14,'#ffc98a','#9adbc0')}${cuadro(228,244,.86,-14,'#9adbc0','#ffc98a')}
 <path d="M144 72c-6-30-24-42-40-40M176 72c6-30 24-42 40-40" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round"/><circle cx="102" cy="32" r="9" fill="#cc1786"/><circle cx="218" cy="32" r="9" fill="#cc1786"/>
 ${tejido('M160 180c24 0 34 24 34 62s-12 86-34 86-34-48-34-86 10-62 34-62z','#c39ae0','ap')}
 <path d="M146 326v20M174 326v20" stroke="${L}" stroke-width="7" stroke-linecap="round"/>
 ${P('M160 64c44 0 64 30 64 64s-24 60-64 60-64-26-64-60 20-64 64-64z','#fbe6d2')}
 ${ojos(136,184,124)}${chapas(116,204,146,11)}${sonrisa(160,146,12)}`,puntadas('ap','#8e62b8',.5));

export const migaja=()=>svg('Migaja, la ratona',`${sombra}
 <path d="M226 304c60 10 78-30 54-62-14-18-36-4-24 12" fill="none" stroke="${L}" stroke-width="14" stroke-linecap="round"/><path d="M226 304c60 10 78-30 54-62-14-18-36-4-24 12" fill="none" stroke="#e8a9b8" stroke-width="7" stroke-linecap="round"/>
 ${P('M128 334c-24 0-34 8-32 18h46v-18zM192 334c24 0 34 8 32 18h-46v-18z','#e8a9b8')}
 ${tejido('M160 178c56 0 84 48 84 96 0 46-34 66-84 66s-84-20-84-66c0-48 28-96 84-96z','#b9b3cf','mp')}
 ${P('M112 226h96l14 92c-36 18-88 18-124 0z','#fff3dc')}${P('M124 268h30v28h-30zM166 268h30v28h-30z','#93c7f9',4)}
 <circle cx="139" cy="264" r="8" fill="#cc1786"/><circle cx="174" cy="262" r="8" fill="#ffc044"/><circle cx="188" cy="264" r="7" fill="#4fa98a"/>
 ${P('M90 236c-24 8-34 30-26 48 18 0 32-10 38-28z','#aaa3c4')}${P('M230 236c24 8 34 30 26 48-18 0-32-10-38-28z','#aaa3c4')}
 ${P('M96 40a46 46 0 1 0 0 92 46 46 0 0 0 0-92zM224 40a46 46 0 1 0 0 92 46 46 0 0 0 0-92z','#b9b3cf')}<circle cx="96" cy="86" r="28" fill="#f3b9c6"/><circle cx="224" cy="86" r="28" fill="#f3b9c6"/>
 ${tejido('M160 62c52 0 78 36 78 72 0 40-36 72-78 72s-78-32-78-72c0-36 26-72 78-72z','#b9b3cf','mp')}
 ${ojos(130,190,134)}${chapas(106,214,158)}<ellipse cx="160" cy="156" rx="11" ry="8" fill="#cc5f7c" stroke="${L}" stroke-width="4"/>${sonrisa(160,170,11)}
 <path d="M104 172l-34 6M106 182l-30 14M216 172l34 6M214 182l30 14" stroke="${L}" stroke-width="3" stroke-linecap="round"/>`,puntadas('mp','#8b83ab',.5));

export const marina=()=>svg('Marina, la pata',`${sombra}
 <path d="M130 326v18m-24 10 24-14 20 14M190 326v18m-20 10 20-14 24 14" fill="none" stroke="#e07f12" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
 ${P('M240 260c36-6 56-30 60-52-28-4-50 6-66 24z','#fff6e6')}
 ${tejido('M160 178c62 0 96 40 96 84 0 48-42 70-96 70s-96-22-96-70c0-44 34-84 96-84z','#fff6e6','dp')}
 ${P('M82 222c-36 22-44 54-32 80 28-4 48-26 52-54z','#f7e6cb')}${P('M238 222c36 22 44 54 32 80-28-4-48-26-52-54z','#f7e6cb')}
 ${P('M160 60c50 0 76 32 76 70s-30 66-76 66-76-28-76-66 26-70 76-70z','#fff6e6')}
 ${tejido('M82 108c0-46 34-72 78-72s78 26 78 72c-50-16-106-16-156 0z','#f28b6b','gp')}${P('M78 104c54-18 110-18 164 0v16c-54-16-110-16-164 0z','#d96a4a')}
 ${P('M160 40c-14-6-14-22 0-20 14-2 14 14 0 20z','#ffd95a',4)}
 ${ojos(130,190,140,11)}${chapas(106,214,160)}${P('M126 158c20-14 48-14 68 0 4 12-14 22-34 22s-38-10-34-22z','#ffb03b')}<path d="M130 162q30 14 60 0" fill="none" stroke="${L}" stroke-width="4" stroke-linecap="round"/>`,puntadas('dp','#e4cfa8',.6)+puntadas('gp','#c9583a',.5));

/* ---------- los hijos tejidos ---------- */
const anillo=(x,y,r,n,a,b,s=.6)=>[...Array(n)].map((_,i)=>{const g=i/n*360;return eslabon(x+r*Math.cos(g*Math.PI/180),y+r*Math.sin(g*Math.PI/180),a,b,s,g+90)}).join('');
const renacuajo=(x,y,g,a,b)=>{let s='';for(let i=0;i<8;i++)s+=eslabon(34+i*13,8*Math.sin(i*.9),a,b,.62);return `<g transform="translate(${x} ${y}) rotate(${g})">${s}<circle r="34" fill="${b}" stroke="${a}" stroke-width="6"/>${anillo(0,0,24,9,a,b,.4)}<g transform="rotate(${-g})">${ojos(-11,11,-4,6)}${sonrisa(0,9,6)}</g></g>`};
export const renacuajos=()=>svg('Coma y Puntico, los renacuajos',renacuajo(62,74,14,'#5f7a34','#b9c97c')+renacuajo(160,160,-16,'#2f7f7a','#8fd3c8'),'','0 0 300 220');
export const fila=()=>{let s='';for(let i=0;i<10;i++){const x=92+i*20,y=132-24*Math.sin(i*.62);s+=`<path d="M${x} ${y+16}v18" stroke="${L}" stroke-width="5" stroke-linecap="round"/><rect x="${x-11}" y="${y-24}" width="22" height="46" rx="11" fill="${i%2?'#9adbc0':'#c7e59a'}" stroke="#4d8f55" stroke-width="4"/><path d="M${x-6} ${y-10}l6 8 6-8" fill="none" stroke="#4d8f55" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`}
 return svg('Fila, la oruga',`${s}<path d="M46 76c-4-20-14-26-22-24M66 76c2-20 12-28 22-26" fill="none" stroke="${L}" stroke-width="4" stroke-linecap="round"/><circle cx="56" cy="114" r="40" fill="#c7e59a" stroke="#4d8f55" stroke-width="5"/>${anillo(56,114,29,6,'#7fb05a','#c7e59a',.55)}${ojos(43,69,110,7)}${sonrisa(56,126,7)}`,'','0 30 300 160')};
export const boton=()=>{let s='';for(let f=0;f<3;f++){const r=36+f*24;for(let i=0;i<=5+f*3;i++){const g=180+(i+.5)/(6+f*3)*180;s+=eslabon(120+r*Math.cos(g*Math.PI/180),160+r*Math.sin(g*Math.PI/180),'#8b83ab','#cfc9e2',.6,g+90)}}
 let c='';for(let i=0;i<10;i++)c+=eslabon(210+i*9,150+12*Math.sin(i*.8),'#c0708a','#f0b6c6',.5);
 return svg('Botón, el ratoncito',`${c}<path d="M20 164a100 100 0 0 1 200 0z" fill="#cfc9e2" stroke="#8b83ab" stroke-width="6" stroke-linejoin="round"/>${s}<circle cx="86" cy="76" r="21" fill="#cfc9e2" stroke="#8b83ab" stroke-width="5"/><circle cx="86" cy="76" r="11" fill="#f3b9c6"/>${ojos(56,56,128,8)}<circle cx="22" cy="152" r="8" fill="#cc5f7c" stroke="${L}" stroke-width="3"/><ellipse cx="70" cy="148" rx="9" ry="6" fill="#f07c86" opacity=".6"/>`,'','0 30 320 150')};
export const dedal=()=>svg('Dedal, el patito para el dedo',`${tejido('M36 190V104c0-54 28-82 74-82s74 28 74 82v86c-48 14-100 14-148 0z','#ffe79a','kp')}<path d="M36 176c48 14 100 14 148 0v14c-48 14-100 14-148 0z" fill="#ffd05a" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>${P('M36 118c-20 8-26 26-20 40 12 0 20-6 24-16zM184 118c20 8 26 26 20 40-12 0-20-6-24-16z','#ffd95a')}${ojos(82,138,92,9)}${chapas(64,156,110,10)}${P('M88 108c12-8 32-8 44 0 2 10-10 16-22 16s-24-6-22-16z','#ff9238',4)}`,puntadas('kp','#e5b53a',.6),'0 0 220 210');
export const solecito=()=>svg('Solecito, el pollito redondo',`<ellipse cx="110" cy="206" rx="58" ry="7" fill="#0002"/>${PATAS}<circle cx="110" cy="112" r="78" fill="#ffcf4a" stroke="#c98a00" stroke-width="5"/><circle cx="110" cy="112" r="78" fill="url(#sp)"/><path d="M60 62a72 72 0 0 1 54-22" fill="none" stroke="#fff3c4" stroke-width="9" stroke-linecap="round"/>${P('M34 112c-18 8-22 24-18 36 12 0 22-8 26-18zM186 112c18 8 22 24 18 36-12 0-22-8-26-18z','#ffc02e',4)}${carita(110,116)}`,puntadas('sp','#d99a00',.55),'0 0 220 220');
export const huevoSolo=()=>svg('El huevito dormido','<path d="M80 12c44 0 64 58 64 98a64 64 0 0 1-128 0c0-40 20-98 64-98z" fill="#f3e6fb" stroke="'+L+'" stroke-width="5"/><path d="M80 12c44 0 64 58 64 98a64 64 0 0 1-128 0c0-40 20-98 64-98z" fill="url(#hp)"/><path d="M44 112q10 10 20 0M96 112q10 10 20 0" fill="none" stroke="#2b1a1c" stroke-width="5" stroke-linecap="round"/>'+chapas(42,118,128,9),puntadas('hp','#d3a7e6',.7),'0 0 160 180');
