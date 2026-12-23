// mascotas de las muñecas: documentos d-vaquita, d-panda, d-ranita, d-erizo, d-osito
const X=require('../pub/escrito.js'),M=require('../pub/motor.js');global.window=global;require('../pub/catalogo.js');
const CAT=(global.LRCatalogo||[]).filter(x=>/Macram/.test(x.linea)&&x.marca==='Miratex'),st=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,''),idc=n=>{n={piel:'piel claro',celeste:'azul índigo'}[n]||n;const r=(CAT.find(x=>st(x.nombre).toLowerCase()===st(n).toLowerCase())||{}).id;if(!r)throw Error('color '+n+': '+CAT.map(x=>x.nombre).join(', '));return r};
const CC=1;
const S='Pedido personalizado. Diseño de Lana Rosa';
const D={
 papa:{t:'Papá 10 cm (pedido)',nota:S,r:[
 ['Pierna','piernas-largas','1: 4ch, 2sc,1w,1sc,1inc (8)\n2: 1inc,1sc,3inc,1sc,2inc (14)\n3: camel 14sc\n4: camel 4sc, negro 3dec, camel 4sc (11)\n5: azul índigo 5sc,1dec,4sc (10)\n6-10: azul índigo 10sc','negro',{par:1}],
 ['Cuerpo','cuerpo','1: 22sc\n2-4: 22sc\n5-9: camel 22sc\n10: camel 2sc,(3sc,1dec)*4 (18)\n11: camel (1sc,1dec)*6 (12)','azul índigo'],
 ['Brazo','brazos','1: Mr 6sc\n2-9: 6sc','camel',{par:1,aj:{x:0,y:0.45}}],
 ['Cabeza','cabeza','1: Mr 6sc\n2: 6inc (12)\n3: (1sc,1inc)*6 (18)\n4: (1sc,1inc,1sc)*6 (24)\n5: (3sc,1inc)*6 (30)\n6: (2sc,1inc,2sc)*6 (36)\n7: negro 11sc, camel 14sc, negro 11sc\n8: negro 10sc, camel 16sc, negro 10sc\n9-10: negro 9sc, camel 18sc, negro 9sc\n11: negro 8sc, camel 20sc, negro 8sc\n12: camel (4sc,1dec)*6 (30)\n13: camel (3sc,1dec)*6 (24)\n14: camel (2sc,1dec)*6 (18)\n15: camel (1sc,1dec)*6 (12)','negro',{cara:{v:9,mm:6,sep:6.6,tipo:'persona'},b:'pelo-corto',bc:'#1d1a1c'}],
 ['Oreja','orejas-lados','V1: 6 pb','camel',{par:1,b:'arete',bc:'#b9bcc2',aj:{x:-0.15,y:-0.7}}]]},
 nene:{t:'Bebé con pañal 6-7 cm (pedido)',nota:S,r:[
 ['Cuerpo','cuerpo','1: Mr 6sc\n2: 6inc (12)\n3: (1sc,1inc)*6 (18)\n4: (1sc,1inc,1sc)*6 (24)\n5-7: 24sc\n8-9: piel claro 24sc\n10: piel claro (2sc,1dec)*6 (18)\n11: piel claro (1sc,1dec)*6 (12)','blanco'],
 ['Pierna','piernas','1: Mr 6sc\n2: 6inc (12)\n3-4: 12sc\n5: (1sc,1dec)*4 (8)\n6: 8sc','piel claro',{par:1,aj:{x:0.3}}],
 ['Brazo','brazos','1: Mr 6sc\n2: (2sc,1inc)*2 (8)\n3-6: 8sc\n7: (2sc,1dec)*2 (6)','piel claro',{par:1,aj:{x:-0.1,y:0.45}}],
 ['Cabeza','cabeza','1: Mr 6sc\n2: 6inc (12)\n3: (1sc,1inc)*6 (18)\n4: (1sc,1inc,1sc)*6 (24)\n5: (3sc,1inc)*6 (30)\n6: café 9sc, piel claro 12sc, café 9sc\n7-10: café 8sc, piel claro 14sc, café 8sc\n11: piel claro (3sc,1dec)*6 (24)\n12: piel claro (2sc,1dec)*6 (18)\n13: piel claro (1sc,1dec)*6 (12)','café',{cara:{v:8,mm:5,sep:6.4,tipo:'bebe'},b:'rizos',bc:'#6b4226'}],
 ['Oreja','orejas-lados','V1: 5 pb','piel claro',{par:1,b:'topito',bc:'#d4a72c',aj:{x:-0.15,y:-0.6}}]]}};
const dl=l=>{const o=[];l.forEach(x=>o.length&&o[o.length-1][1]===x?o[o.length-1][0]++:o.push([1,x]));return o},docs={};let mal=0,nu=0;
for(const g in D){const d=D[g],piezas=[],escritas={},ajustes={};
 for(const [nom,papel,tx,color,ex={}] of d.r){const id='q'+g+(piezas.length+10);let l;try{l=X.leerPatron(tx,idc(color),n=>{try{return idc(n)}catch(e){return null}},!!ex.ida)}catch(e){mal++;console.log('MAL',g,nom,e.message);continue}nu++;
  tx.split('\n').forEach(z=>{const m=/^(\d+)(?:-(\d+))?:.*\((\d+)\)$/.exec(z);if(m){const f=l[(m[2]||m[1])-1],n=f&&(f.n||f.col.length);if(n!==+m[3])console.log('CUENTA',g,nom,z,n),mal++}});
  const p={id,nombre:nom,forma:'bola',ancho:6,alto:6,color:idc(color),cantidad:ex.par?2:1,papel,cerrada:l[l.length-1].n<=9&&/^cabeza/.test(papel),franjas:[],manchas:[]};if(ex.cara)p.cara=ex.cara;if(ex.b)p.bordado=ex.b;if(ex.bc)p.bordadoColor=ex.bc;if(ex.aj)ajustes[id]=ex.aj;
  piezas.push(p);escritas[id]={filas:l.map(f=>({o:dl(f.ops).map(x=>x.join(' ')).join(','),c:JSON.stringify(dl(f.col)),...(f.cad?{k:f.cad}:{}),...(f.resto?{r:f.resto}:{})})),cerrada:l[l.length-1].n<=9&&/^cabeza/.test(papel),plana:false,nueva:true,...(ex.ida?{ida:true}:{})}}
 docs['d-'+g]={titulo:d.t,nota:d.nota,mini:'',dice:piezas.length+' piezas',actualizado:Date.now(),datos:JSON.stringify({muestra:{pb4:10,v4:10},linea:'Miratex|Hilo Macramé',piezas,activa:0,progreso:{},modo:'libre',disenoId:'d-'+g,titulo:d.t,actualizado:0,escritas,ajustes})}}
module.exports=docs;if(require.main===module)console.log(nu,'bien',mal,'mal');
