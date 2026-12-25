#!/usr/bin/env python3
"""Arma la muestra de la novela en una carpeta lista para abrir: python3 armar.py CARPETA
Copia lo propio y toma del sitio imágenes, fuentes, dibujos.js, voz.js y las grabaciones que ya existen (rutas relativas)."""
import json, re, shutil, sys
from pathlib import Path
AQUI = Path(__file__).resolve().parent; R = AQUI.parents[2]; S = Path(sys.argv[1]); A = R / 'aventuras-de-rosina'
def copia(o, d): (S / d).parent.mkdir(parents=True, exist_ok=True); shutil.copy(o, S / d)
for f in ['index.html', *[f'js/{x.name}' for x in (AQUI / 'js').glob('*.js')]]: copia(AQUI / f, f)
cap = (AQUI / 'js/capitulo1.js').read_text(encoding='utf-8') + (AQUI / 'js/juego.js').read_text(encoding='utf-8')
for p in {'saludo', *re.findall(r'rosina:(\w+)', cap)}: copia(R / f'img/aventuras/rosina-original/{p}.webp', f'rosina/{p}.webp')
for p in set(re.findall(r'luna:(\w+)', cap)): copia(R / f'img/aventuras/plano/luna-{p}.webp', f'luna/{p}.webp')
copia(R / 'img/aventuras/implementos/gancho.webp', 'implementos/gancho.webp'); copia(R / 'img/aventuras/fotos/nudo-corredizo.webp', 'fotos/nudo-corredizo.webp')
copia(R / 'fonts/dynapuff-latin.woff2', 'fuentes/dynapuff.woff2'); copia(R / 'fonts/hanken-grotesk-latin.woff2', 'fuentes/hanken.woff2')
(S / 'sitio').mkdir(exist_ok=True)
d = (A / 'js/dibujos.js').read_text(encoding='utf-8')
d = re.sub(r"import \{ POSES_PLANO \}.*", 'const POSES_PLANO = {};', d).replace('/img/aventuras/', '').replace("texto(240, 40, 'cruza", "texto(222, 40, 'cruza")
d = d.replace("HA = '#cc1786'", "HA = '#d99a00'").replace("HB = '#ff66c4'", "HB = '#ffd95a'").replace("700, HA)", "700, '#7a4f00')")  # hilo amarillo
(S / 'sitio/dibujos.js').write_text(d, encoding='utf-8')
(S / 'sitio/voz.js').write_text((A / 'js/voz.js').read_text(encoding='utf-8').replace("'/aventuras-de-rosina/audio/'", "'audio/'"), encoding='utf-8')
guion = json.loads((AQUI.parent / 'audio/guion-audio.json').read_text(encoding='utf-8'))
hechos = json.loads((A / 'audio/indice.json').read_text(encoding='utf-8')); usados = {}
lecc = {f'{t}. {x}' for t, x in re.findall(r"L6\('([^']+)','([^']+)'", cap)}
for g in guion:
    if g['clave'] in hechos and (g['texto'] in lecc or f"'{g['texto']}'" in cap): usados[g['clave']] = 1; copia(A / f"audio/{g['clave']}.mp3", f"audio/{g['clave']}.mp3")
(S / 'audio/indice.json').write_text(json.dumps(usados)); copia(A / 'audio/musica-fondo.mp3', 'audio/musica-fondo.mp3')
print(len(usados), 'grabaciones reutilizadas;', len(lecc), 'lecciones;', sum(1 for x in S.rglob('*') if x.is_file()), 'archivos')
