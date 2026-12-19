"""Genera catalogo.js (colores de hilos de la Mercería) desde los Excel de pedidos.
Uso: python3 herramientas/disenador-patrones/generar_catalogo.py
Los colores en pantalla son aproximados (por el nombre); cuando la Mercería esté
cargada en la base, este catálogo debe salir de obtener_paleta_merceria()."""
import json, re, unicodedata, pathlib, openpyxl
AQUI = pathlib.Path(__file__).parent
CARGA = AQUI.parent / 'merceria-carga'
def sin_tildes(s): return ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn')
# color aproximado por palabras del nombre (la más específica primero)
TONOS = [
 ('rojo coral neon','#FF4F5E'),('coral','#F26B5B'),('rosa muy claro','#F9DCE6'),('rosa palo','#E8B4B8'),('palo de rosa','#D8A1A4'),('rosa antiguo','#C98A8F'),
 ('rosa palido','#F6CAD6'),('rosa suave','#F7C6D4'),('rosa claro','#F6B8CC'),('rosa fuerte','#E8478B'),('rosa salmon','#F4A08C'),('beige rosado','#E6C3B4'),('rosa','#F28FB5'),
 ('fucsia oscuro','#B0236E'),('fucsia','#E0338A'),('magenta','#D6247F'),('rojo vino','#7A1F2B'),('vino rojizo','#8E2433'),('vino oscuro','#5E1A26'),('rojo carmin','#B0172E'),('rojo teja','#B5523B'),('rojo','#D32F2F'),
 ('naranja rojizo','#E2572B'),('naranja salmon','#F28A6B'),('naranja caramelo','#D9822B'),('naranja','#F08A24'),('salmon','#F49A85'),('durazno','#F8C3A0'),('terracota','#B85C3C'),
 ('amarillo oro','#E5A823'),('amarillo mostaza','#C99A1E'),('mostaza','#C99A1E'),('amarillo limon','#F3E74B'),('amarillo pastel','#F8E9A1'),('amarillo palido','#F7EBB0'),('amarillo claro','#F6E58D'),('limon claro','#EEF08A'),('amarillo','#F5D130'),
 ('verde limon','#B9D532'),('verde lima','#A7D13A'),('lima','#A7D13A'),('verde pistacho','#B5CC7A'),('verde brillante','#2FAE4E'),('verde oliva oscuro','#55592A'),('verde oliva','#7A7D3A'),('verde oscuro','#1F5A33'),('verde petroleo','#1F5C5A'),('verde agua','#8FD3C4'),('aguamarina','#6FCFC0'),('menta','#A8E0C8'),('verde','#3E9B4F'),
 ('turquesa azulado','#1FA3B0'),('turquesa','#2BB3B1'),('azul petroleo','#1D5A6B'),('azul electrico','#1F5BE0'),('azul rey','#2A4FB5'),('azul marino','#1E2A55'),('azul indigo','#33357A'),('azul grisaceo','#7F91A6'),('azul palido','#C9DDF2'),('azul cielo','#8EC5EC'),('celeste claro','#BFE0F5'),('celeste','#9ED0F0'),('azul','#3B6FC4'),
 ('lila','#B9A6E3'),('morado','#6B3FA0'),('ciruela','#6E2B57'),
 ('cafe oscuro','#4A2E21'),('cafe terracota','#9A5232'),('cafe caramelo','#9B5E2E'),('cafe claro','#A9774F'),('cafe','#6F4A33'),('camel','#C1915E'),('piel claro','#F3D2B8'),('piel','#EBC1A0'),('beige','#E1CBA8'),
 ('marfil','#F6EEDC'),('crema','#F3E8CF'),('crudo','#EFE6D2'),('natural','#E9DCC1'),('blanco','#FBFAF6'),('gris claro','#C9C9CC'),('gris','#9A9A9E'),('negro','#232023'),('dorado claro','#E2C77A'),('dorado','#C9A23C'),
]
def tono(nombre):
    n = sin_tildes(nombre.lower())
    for k, h in TONOS:
        if k in n: return h
    return None
def metros(pres):
    m = re.search(r'(\d+)\s*g\s*·\s*(\d+)\s*m', pres or '')
    return (int(m.group(2)) / int(m.group(1))) if m else None
items = []
# Miratex: pedido hecho el 19-dic-2026
ws = openpyxl.load_workbook(CARGA / 'pedido-miratex-1.xlsx', data_only=True)['Pedido']
for r in ws.iter_rows(min_row=7, values_only=True):
    if not r[0] or not r[3] or r[3] == '—': continue
    linea, cod, nom, pres = r[1], str(r[3]), r[4], r[5]
    h = tono(nom)
    if not h: continue
    items.append({'marca': 'Miratex', 'linea': linea, 'codigo': cod, 'nombre': nom, 'pres': pres, 'mg': metros(pres), 'hex': h, 'estado': 'pedido'})
# Texmundo: lista armada, aún no comprada (Texmundo cerrado hasta el 12-ene-2027)
ws = openpyxl.load_workbook(CARGA / 'pedido-texmundo-completo-confirmados.xlsx', data_only=True)['Pedido']
for r in ws.iter_rows(min_row=8, values_only=True):
    if not r[0] or not r[4]: continue
    prod = re.sub(r'\s*\(.*?\)\s*', ' ', str(r[2])).strip()
    m = re.match(r'(\S+)\s+(.*)', str(r[4]).strip())
    if not m: continue
    cod, nom = m.group(1), m.group(2)
    h = tono(nom)
    if not h or 'confirmar' in nom: continue
    mm = re.search(r'(\d+)\s*m\b', str(r[2]))
    g = r[5] if isinstance(r[5], (int, float)) else None
    linea = re.sub(r'\s+\d+\s*m$', '', prod).replace('Cono x kilo ', 'Cono ')
    items.append({'marca': str(r[3]), 'linea': linea, 'codigo': cod, 'nombre': nom, 'pres': str(r[5]), 'mg': (int(mm.group(1)) / g) if (mm and g) else None, 'hex': h, 'estado': 'por comprar'})
# una sola fila por línea y código
vistos, unicos = set(), []
for it in items:
    k = (it['marca'], it['linea'], it['codigo'])
    if k in vistos: continue
    vistos.add(k); it['id'] = '{}|{}|{}'.format(*k); unicos.append(it)
txt = '/* Generado por generar_catalogo.py: no editar a mano. Colores en pantalla aproximados. */\n'
txt += 'window.LRCatalogo = ' + json.dumps(unicos, ensure_ascii=False, indent=0) + ';\n'
(AQUI / 'catalogo.js').write_text(txt)
lineas = {}
for it in unicos: lineas.setdefault((it['marca'], it['linea'], it['estado']), 0); lineas[(it['marca'], it['linea'], it['estado'])] += 1
for k, v in lineas.items(): print(k, v)
print(len(unicos), 'colores')
