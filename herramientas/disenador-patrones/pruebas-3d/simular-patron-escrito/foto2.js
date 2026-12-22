const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:600,height:700}});pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.goto('file://'+__dirname+'/armar.html');await pg.waitForFunction(()=>window.listo,null,{timeout:120000});await pg.waitForTimeout(800);
for(const [n,y] of [['34',-Math.PI+0.6],['frente',-Math.PI],['lado',-Math.PI/2],['atras',0.5]]){await pg.evaluate(y=>vista.vista(y,0.12),y);await pg.waitForTimeout(600);await pg.screenshot({path:__dirname+'/armado-'+n+'.png'});}
await b.close();})();
