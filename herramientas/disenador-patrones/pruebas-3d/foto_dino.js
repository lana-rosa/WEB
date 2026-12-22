const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:700,height:820}});const er=[];pg.on('pageerror',e=>er.push(e.message));
await pg.goto('file://'+process.cwd()+'/dinosaurio-3d.html');await pg.waitForTimeout(2500);
for(const [n,y,p] of [['frente',-0.45,0.12],['lado',-1.4,0.1],['atras',2.4,0.2]]){await pg.evaluate(([y,p])=>vista.vista(y,p),[y,p]);await pg.waitForTimeout(1500);await pg.screenshot({path:process.env.SP+'/dino-'+n+'.png'});}
console.log('errores',er);await b.close();})();
