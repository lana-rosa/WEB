// Perrito 20 cm «vaquita» v3.5: cuerpo blanco con manchitas redondeadas (mínimo 2 puntos y 2 vueltas: sin cruces ni rayitas)
global.window=global;const M=require(process.cwd()+'/motor.js');const P=require(process.cwd()+'/plantilla.js');
const v3=P.perritoSentado({alto:20,hocico:'medio',orejas:'caidas',base:'BLANCO',dos:'NEGRO',cara:true,lomo:true,pintas:true},{pb4:10,v4:10});
const pz=k=>v3.piezas.find(p=>p.parte===k), cuerpo=pz('cuerpo'), cola=pz('cola'), patad=pz('patad'), patat=pz('patat');
// formas: [desde, cuántos] por vuelta, relativo al centro de la mancha
const F={R:[[0,2],[-1,3],[0,2]], RL:[[0,2],[-1,3],[-1,3],[0,2]], P:[[0,2],[1,2]], Q:[[1,2],[0,2]], O:[[0,3],[-1,3]], G:[[0,2],[-1,3],[-1,4],[0,3],[1,2]]};
// [vuelta de arriba, posición en la vuelta (0 = marcador/espalda, 0,5 = pecho), forma]
const MANCHAS=[[10,0.15,'R'],[12,0.35,'P'],[13,0.70,'O'],[15,0.25,'Q'],[16,0.86,'G'],[18,0.12,'R'],[21,0.66,'P'],[23,0.86,'O'],[24,0.19,'RL'],[27,0.62,'Q'],[28,0.05,'P'],[30,0.80,'R'],[32,0.30,'O'],[34,0.72,'P'],
  [15,0.45,'P'],[18,0.57,'Q'],[22,0.41,'P'],[26,0.53,'Q'],[30,0.46,'P'],[33,0.57,'Q']];   // las últimas 6: pecas del pecho (2 × 2 corridas)
const NUCA={36:[[-1,2]],37:[[-2,4]],38:[[-2,4]]};                                            // empata con el negro de la nuca de la cabeza
function pintar(vueltas,lista,extra){vueltas.forEach(v=>{const n=v.n;v.col=v.col.map((c,k)=>{
  const en=(a,w)=>((k-a)%n+n)%n<w;
  const neg=lista.some(([v0,u0,f])=>{const r=v.v-v0,fo=F[f];if(r<0||r>=fo.length)return false;return en(Math.round(u0*n)+fo[r][0],fo[r][1]);})||(extra&&extra[v.v]||[]).some(([a,w])=>en(a,w));
  return neg?'NEGRO':'BLANCO';});});}
pintar(cuerpo.res.vueltas,MANCHAS,NUCA);
// patas delanteras y muslos: las pecas de 1 punto pasan a 2 × 2 corridas, en el mismo lugar
[patad,patat].forEach(p=>{const pecas=[];p.res.vueltas.forEach(v=>v.col.forEach((c,k)=>{if(c==='NEGRO')pecas.push([v.v,(k+0.5)/v.n,'P']);}));pintar(p.res.vueltas,pecas,null);});
cola.res.vueltas.forEach(v=>{v.col=v.col.map(()=>v.v<=4?'NEGRO':'BLANCO');});
[cuerpo,cola,patad,patat].forEach(p=>{p.res=M.retexto(p.res);});
// revisión: ningún tramo negro de 1 punto y ninguna mancha de una sola vuelta
let malos=[];[cuerpo,patad,patat].forEach(p=>p.res.vueltas.forEach((v,i)=>{const n=v.n,col=v.col;for(let k=0;k<n;k++){if(col[k]!=='NEGRO')continue;const izq=col[(k-1+n)%n]==='NEGRO',der=col[(k+1)%n]==='NEGRO';if(!izq&&!der)malos.push(p.parte+' V'+v.v+' p'+(k+1)+' (1 punto)');}}));
console.log('revisión:',malos.length?malos.join(', '):'sin puntos sueltos de 1');
const out={};[['cuerpo',cuerpo],['cola',cola],['patad',patad],['patat',patat]].forEach(([k,p])=>out[k]=p.res.vueltas.map(v=>[v.v,v.n,v.tramos]));
out.mapas={};[['cuerpo',cuerpo],['patad',patad],['patat',patat]].forEach(([k,p])=>out.mapas[k]=p.res.vueltas.map(v=>v.col.map(c=>c==='NEGRO'?'#':'.').join('')));
require('fs').writeFileSync(process.argv[2],JSON.stringify(out));
['cuerpo','patad','patat'].forEach(k=>{console.log('--',k);out.mapas[k].forEach((m,i)=>console.log(String(i+1).padStart(2),m));});
