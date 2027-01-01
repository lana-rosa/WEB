import sys,os,json,datetime
sys.path.insert(0,'/home/user/WEB/herramientas/pruebas')
from agenda_util import *
O=sys.argv[1]; css=open(sys.argv[2]).read() if len(sys.argv)>2 else ''
anchos=[int(x) for x in (sys.argv[3] if len(sys.argv)>3 else '390,1280').split(',')]
D={'nombre':'Laura'}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROMIUM)
    for w in anchos:
        c=contexto(b,w,844 if w<500 else 800,datos=D,config_abierta=False,device_scale_factor=2 if w<500 else 1.5); 
        pg=abrir(c,'',1800,config=False)
        if css:
            pg.add_style_tag(content=css)
            pg.evaluate('''async()=>{const P=[['#C81B6D','#E74E96','#FDE1EC','#F6A9C9'],['#B0440F','#F47B45','#FFE3D3','#F8B490'],['#0B6F64','#1FA99A','#D3F2ED','#86D3C8'],['#6438B0','#8B62DB','#EAE1FC','#C2A8F0'],['#8A6100','#F2B51D','#FFEDB8','#F7D166']];
              const im=[...document.querySelectorAll('.pestana img.ic-dibujo')];
              for(let i=0;i<5;i++){let s=await (await fetch(im[i].src)).text();const p=P[i];
                s=s.replace(/#B0356F/gi,p[0]).replace(/#C81B6D/gi,p[0]).replace(/#E74E96/gi,p[1]).replace(/#FBE4EF/gi,p[2]).replace(/#FDE3EE/gi,p[2]).replace(/#F28FC0/gi,p[3]).replace(/#9EA2F9/gi,p[3]).replace(/#F9C6DD/gi,p[3]).replace(/#93C7F9/gi,p[2]);
                im[i].src='data:image/svg+xml;utf8,'+encodeURIComponent(s)}}'''); pg.wait_for_timeout(300)
        ids=[('ini','mi-panel'),('pro',None),('mat',None),('neg',None),('fec',None),('hoja','control-pedidos')]
        for i,(n,h) in enumerate(ids):
            if h is None:
                pg.evaluate("i=>document.querySelectorAll('.pestana')[i].click()",i)
            elif i: pg.evaluate("h=>location.hash=h",h)
            pg.wait_for_timeout(500); pg.evaluate("scrollTo(0,0)"); pg.wait_for_timeout(150)
            pg.screenshot(path=f'{O}-{w}-{n}.png')
        print(w,pg.evaluate("[...document.querySelectorAll('.pestana')].map(e=>e.textContent.trim()+'|'+e.className)"),pg.errs[:2]); c.close()
    b.close()
