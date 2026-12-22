import json,re,html,sys
import os; S=os.path.dirname(os.path.abspath(__file__))
d=json.load(open(S+'/vaquita.json')); src=open(S+'/v3-original-jennifer.html').read()
def tag(c): return {'BLANCO':"<b class='B'>BLANCO</b> ",'NEGRO':"<b class='N'>NEGRO</b> "}.get(c,'')
def filas(lst):
    o=[]
    for v,n,tr in lst:
        t=' · '.join(tag(x.get('color'))+html.escape(x['texto']) for x in tr)
        if v==1: t=t.replace('6 pb','6 pb en anillo mágico',1)
        o.append(f"<tr><th>V{v}</th><td class=n>({n})</td><td>{t}</td></tr>")
    return '\n'.join(o)
def reemplazar(s,titulo,nuevas):
    i=s.index('<h2>'+titulo); a=s.index('<table>',i)+len('<table>'); b=s.index('</table>',a)
    return s[:a]+'\n'+nuevas+'\n'+s[b:],s[a:b]
s,vc=reemplazar(src,'Cuerpo',filas(d['cuerpo'])); s,vk=reemplazar(s,'Cola',filas(d['cola']))
sin=lambda t: re.sub(r"<b class='?[BN]'?>(BLANCO|NEGRO)</b> ?",'',t).replace('1 aum (negro + blanco)','1 aum').replace('1 aum (blanco + negro)','1 aum')
def puntos(t):
    out=[]
    for row in re.findall(r'<tr>.*?</tr>',t):
        v=re.search(r'<th>V(\d+)',row).group(1); n=re.search(r'\((\d+)\)',row).group(1)
        x=re.sub(r'<[^>]+>','',sin(row.split('</td><td>')[1]))
        while True:
            m=re.search(r'\(([^()]*)\)\s*×(\d+)',x)
            if not m: break
            x=x.replace(m.group(0),', '.join([m.group(1)]*int(m.group(2))),1)
        ops=[]
        for p in re.split(r'[,·]',x):
            m=re.match(r'(\d+) (pb|aum|dism)',p.strip())
            if m: ops+=[m.group(2)]*int(m.group(1))
        out.append((v,n,ops))
    return out
print('misma estructura:',puntos(vc)==puntos(filas(d['cuerpo'])),puntos(vk)==puntos(filas(d['cola'])))
V=sys.argv[1]
R=[('<title>Perrito blanco y negro 20 cm v3</title>',f'<title>Perrito blanco y negro 20 cm v{V} vaquita</title>'),
('<h1>Perrito blanco y negro · 20 cm · versión 3 (cambio de color sencillo)</h1>',f'<h1>Perrito blanco y negro · 20 cm · versión {V} «vaquita» (cambio de color sencillo)</h1>'),
('<p>Diseño de Lana Rosa con las proporciones del perrito sentado de nuestra página',f'<div class=caja><b>Versión {V} (20 de diciembre):</b> el cliente dijo que el pelaje es <b>blanco con manchas negras, como una vaquita</b>, y en la foto la espalda no se ve negra. Por eso <b>el cuerpo ahora es blanco con manchas negras pequeñas y de forma irregular</b> (lomo, costados y una en la nuca, que empata con el negro de la parte de atrás de la cabeza) y pecas sueltas en el pecho, y <b>la cola es blanca con la punta negra</b> (el cliente no dijo el color de la cola: si la prefiere toda blanca, teje la V1 a la V4 en blanco). Las manchitas son redondeadas, de mínimo 2 puntos y 2 vueltas (sin cruces ni rayitas). Las pecas de las patas y los muslos se quedan como en la versión 3, de 1 punto. Reemplaza las versiones 3.1 a 3.5. <b>La cabeza, las patas, los muslos y las orejas no cambian</b>, y todas las cuentas son iguales a la versión 3: el tamaño se conserva.</div>\n<p>Diseño de Lana Rosa con las proporciones del perrito sentado de nuestra página'),
('<h2>Cuerpo</h2><p>Más alto y un poco más angosto que antes (60 puntos), para que quede sentado en cuatro patas como el perrito de la página.','<h2>Cuerpo</h2><p>Más alto y un poco más angosto que antes (60 puntos), para que quede sentado en cuatro patas como el perrito de la página. <b>Blanco con manchas negras pequeñas («vaquita»):</b> quedan en el lomo (cerca del marcador), en los costados y en la nuca; el pecho queda blanco con pecas sueltas.'),
('<h2>Cola</h2><p>Negra, como el lomo (si la del perrito es blanca, tejela igual en blanco).','<h2>Cola</h2><p>Blanca con la punta negra (empieza por la punta: V1 a V4 en negro). Si el cliente la prefiere toda blanca, teje también esas vueltas en blanco.'),
('<li><b>Cabeza al cuerpo:</b> el mentón blanco sobre el pecho blanco y la nuca negra sobre el lomo negro.</li>','<li><b>Cabeza al cuerpo:</b> el mentón blanco sobre el pecho blanco y la nuca negra sobre la mancha negra de la nuca del cuerpo (V36 a V38, junto al marcador).</li>'),
]
for a,b in R:
    assert a in s, a[:50]; s=s.replace(a,b,1)
open(S+f'/perrito-20cm-v{V}-vaquita.html','w').write(s)
