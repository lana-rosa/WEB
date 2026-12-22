const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
for(const nom of ['cuerpo','cola','brazo','pierna']){const pg=await b.newPage({viewport:{width:500,height:560}});pg.on('pageerror',e=>console.log(nom,'ERR',e.message));pg.on('console',m=>{if(!/GL/.test(m.text()))console.log(nom,m.text())});
await pg.goto('file://'+__dirname+'/ver.html#'+nom);await pg.waitForFunction(()=>window.listo,null,{timeout:60000});await pg.waitForTimeout(800);
for(const [n,y] of [['lado',-Math.PI/2],['34',-Math.PI+0.6],['frente',-Math.PI],['atras',0]]){await pg.evaluate(y=>vista.vista(y,0.1),y);await pg.waitForTimeout(500);await pg.screenshot({path:__dirname+'/'+nom+'-'+n+'.png'});}await pg.close();}
await b.close();})();
