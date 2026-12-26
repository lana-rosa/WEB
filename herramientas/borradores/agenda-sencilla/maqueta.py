from playwright.sync_api import sync_playwright
import os
S='/tmp/claude-0/s/801629650564/scratchpad/'; U='http://localhost:8765'
LUPA='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#3b2a33" stroke-width="2.6" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>'
IC=lambda n,s=28:f'<img src="{U}/img/agenda/menu/{n}.svg" width={s} height={s}>'
TABS=[('panel','Inicio'),('proyectos','Proyectos'),('materiales','Materiales'),('emprendimiento','Negocio'),('fechas','Fechas')]
CSS='''<link rel=stylesheet href="%s/css/fuentes.css"><style>*{box-sizing:border-box;margin:0}body{font-family:'Hanken Grotesk',sans-serif;color:#3b2a33;background:#fff;font-size:16px}
.top{display:flex;align-items:center;gap:10px;padding:10px 16px;border-bottom:1px solid #F5C2DB}.top .l{height:38px;border-radius:8px}.top b{flex:1;font:600 17px DynaPuff;color:#C81B6D}
.bus{display:flex;align-items:center;gap:8px;border:1.5px solid #b9a3ae;border-radius:24px;height:44px;padding:0 14px;font-weight:600;background:#fff}.av{width:42px;height:42px;border-radius:12px;border:2px solid #F28FC0;object-fit:cover;background:#FBE4EF}
main{padding:18px 16px}h1{font:600 25px DynaPuff;color:#C81B6D}h2{font-size:18px;margin:22px 0 10px}.s{color:#6b5a63;margin-top:4px;line-height:1.4}
.g{display:grid;grid-template-columns:1fr 1fr;gap:10px}.b{border:1.5px solid #F5C2DB;border-radius:16px;padding:14px;font-weight:700;min-height:62px;display:flex;align-items:center}
.li{display:flex;align-items:center;min-height:58px;border-bottom:1px solid #f0dfe7;gap:12px}.li>div{flex:1}.li strong{display:block}.li small{color:#6b5a63;font-size:14px}.li i{color:#C81B6D;font-style:normal;font-size:22px}
.p{background:#E01E79;color:#fff;border-radius:28px;height:54px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:17px;margin-top:16px}
.v{color:#C81B6D;font-weight:700;padding:16px 0}.nav{position:fixed;bottom:0;left:0;right:0;display:grid;grid-template-columns:repeat(5,1fr);border-top:1px solid #F5C2DB;background:#fff;padding:6px 4px}
.nav div{text-align:center;font-size:12.5px;font-weight:600;padding:5px 0;border-radius:12px}.nav .on{background:#FBE4EF;color:#A8155A}.nav img{display:block;margin:0 auto 2px}
.f label{display:block;font-weight:700;margin:14px 0 6px}.f .c{border:1.5px solid #cdb8c3;border-radius:12px;height:48px;padding:13px;color:#8a7680}</style>'''%U
def top(): return f'<div class=top><img class=l src="{U}/img/logo-agenda-360.webp?v=8" onerror="this.remove()"><b>Mi agenda</b><div class=bus>{LUPA}Buscar</div><img class=av src="{U}/img/agenda/ui/rosina-iconos/tejiendo.webp" onerror="this.src=\'{U}/img/mini/rosina-checklist.webp\'"></div>'
def nav(k): return '<div class=nav>'+''.join(f'<div class="{"on" if i==k else ""}">{IC(n)}{t}</div>' for i,(n,t) in enumerate(TABS))+'</div>'
li=lambda a,b='':f'<div class=li><div><strong>{a}</strong><small>{b}</small></div><i>›</i></div>'
HOME='''<h1>Buenos días, Jennifer</h1><p class=s>Sábado 26 de diciembre · Hecho a mano, con amor</p><h2>¿Qué quieres hacer?</h2><div class=g><div class=b>Anotar un pedido</div><div class=b>Anotar una venta o gasto</div><div class=b>Seguir un proyecto</div><div class=b>Ver mi calendario</div></div><h2>Lo que viene</h2>'''+li('Osito para María','Entrega el martes 29')+li('Comprar lana rosa','Lista de compras')+'<h2>Este mes</h2>'+li('Te quedaron $ 180.000','Ventas $ 260.000 · Gastos $ 80.000')
SEC='<h1>Proyectos</h1><h2>Lo que más se usa</h2>'+li('Proyectos','Lo que estás tejiendo y lo que sigue')+li('Mis patrones','Dónde guardaste cada patrón')+li('Mis ideas','Notas rápidas')+li('Mi semana tejiendo','Qué tejes cada día')+'<div class=v>Ver las otras 7 hojas ▾</div>'
LISTA='<p class=v style="padding:0 0 8px">‹ Negocio</p><h1>Control de pedidos</h1><div class=p>+ Agregar pedido</div><h2>Por entregar</h2>'+li('Osito para María','Martes 29 · Falta cobrar $ 40.000')+li('Gorro para Ana','8 de enero · Pagado')+'<h2>Entregados</h2>'+li('Ver 6 pedidos')
FORM='<p class=v style="padding:0 0 8px">‹ Pedidos</p><h1>Pedido nuevo</h1><div class=f>'+''.join(f'<label>{a}</label><div class=c>{b}</div>' for a,b in [('¿Quién lo pidió?','Nombre'),('¿Qué es?','Ej.: osito de 20 cm'),('¿Cuándo lo entregas?','Elige la fecha'),('¿Cuánto vale?','$')])+'</div><div class=v>Más datos (teléfono, abonos, notas) ▾</div><div class=p style="margin-top:0">Listo</div>'
side='<aside style="width:220px;border-right:1px solid #F5C2DB;padding:16px">'+''.join(f'<div style="display:flex;gap:12px;align-items:center;padding:12px;border-radius:12px;font-weight:600;{"background:#FBE4EF;color:#A8155A" if i==0 else ""}">{IC(n,32)}{t}</div>' for i,(n,t) in enumerate(TABS))+'</aside>'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium')
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    for n,(h,k) in {'inicio':(HOME,0),'seccion':(SEC,1),'lista':(LISTA,3),'formulario':(FORM,3)}.items():
        pg.goto(U+'/llms.txt'); pg.set_content(CSS+top()+'<main>'+h+'</main>'+nav(k)); pg.wait_for_timeout(500); pg.screenshot(path=S+f'fotos/prop-{n}.png')
    pc=b.new_page(viewport={'width':1280,'height':800},device_scale_factor=2)
    t=top().replace('<div class=bus>'+LUPA+'Buscar</div>','<div class=bus style="width:420px;color:#6b5a63">'+LUPA+'Buscar una hoja, clienta o pedido</div>')
    pc.goto(U+'/llms.txt'); pc.set_content(CSS+t+'<div style="display:flex;min-height:735px">'+side+'<main style="flex:1;max-width:860px;padding:28px 40px">'+HOME.replace('class=g','class=g style="grid-template-columns:repeat(4,1fr)"')+'</main></div>'); pc.wait_for_timeout(500); pc.screenshot(path=S+'fotos/prop-compu.png')
    b.close()
from PIL import Image, ImageDraw, ImageFont
import glob
F=ImageFont.truetype(next(iter(glob.glob('/usr/share/fonts/**/*Bold.ttf',recursive=True))),30)
def fila(fs,ts,out):
    W=[Image.open(S+'fotos/'+f).convert('RGB').resize((585,1266)) for f in fs]; c=Image.new('RGB',(len(W)*610+25,1350),'#e9dfe4'); d=ImageDraw.Draw(c)
    for i,(im,t) in enumerate(zip(W,ts)): c.paste(im,(25+i*610,65)); d.text((25+i*610,16),t,font=F,fill='#3b2a33')
    c.save(S+'fotos/'+out)
fila(['hoy-panel-390.png','prop-inicio.png','hoy-seccion-390.png','prop-seccion.png'],['HOY: inicio','PROPUESTA: inicio','HOY: Proyectos','PROPUESTA: Proyectos'],'comparar-1.png')
fila(['hoy-control-pedidos-390.png','prop-lista.png','prop-formulario.png'],['HOY: pedidos','PROPUESTA: pedidos','PROPUESTA: pedido nuevo'],'comparar-2.png')
