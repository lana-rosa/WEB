// simula varias cabezas y guarda tres vistas de cada una
const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
const C=JSON.parse(fs.readFileSync(process.env.SP+'/cabezas.json'));
for(const [nom,o] of Object.entries(C)){const pg=await b.newPage({viewport:{width:500,height:560}});const er=[];pg.on('pageerror',e=>console.log(nom,'ERR',e.message));
await pg.goto('file://'+process.cwd()+'/prueba-simulacion.html#c='+encodeURIComponent(JSON.stringify(o)));await pg.waitForFunction(()=>window.vista,null,{timeout:20000});await pg.waitForTimeout(800);
for(const [n,y,p] of [['34',-Math.PI+0.6,0.15],['lado',-Math.PI/2,0.05],['frente',-Math.PI,0.1]]){await pg.evaluate(([y,p])=>vista.vista(y,p),[y,p]);await pg.waitForTimeout(700);await pg.screenshot({path:process.env.SP+'/cab-'+nom+'-'+n+'.png'});}
if(er.length)console.log(nom,er);await pg.close();}
await b.close();})();
