"""Rosina para «Tu amigurumi en 3D», sin el borde blanco de calcomanía (Jennifer, 31-dic-2026).
Sale de los dibujos grandes de herramientas/aventuras-de-rosina/ilustraciones/rosina-hd (los mismos de la agenda). Uso: python3 rosina-sin-borde.py"""
import os
from PIL import Image
A = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(A, '../../..'); HD = os.path.join(R, 'herramientas/aventuras-de-rosina/ilustraciones/rosina-hd')
POSES = {'saludo': ('recortes7/saludo', 640), 'idea': ('recortes7/idea', 360), 'corazon': ('recortes7/abrazo', 360), 'ovillo': ('recortes7/ovillo', 360),
         'tejiendo': ('recortes6/tejiendo2', 360), 'gancho': ('recortes6/gancho', 360), 'lupa': ('recortes6/lupa', 360), 'lista': ('recortes6/contando', 360)}
for n, (f, alto) in POSES.items():
    i = Image.open(os.path.join(HD, f + '.webp')).convert('RGBA')
    i = i.crop(i.getchannel('A').point(lambda a: 255 if a > 12 else 0).getbbox()); i = i.resize((round(i.width * alto / i.height), alto), Image.LANCZOS)
    for d in (os.path.join(A, 'marca'), os.path.join(R, 'img/tu-amigurumi/marca')): i.save(os.path.join(d, 'rosina-' + n + '.webp'), quality=88, method=6)
    print(n, i.size, os.path.getsize(os.path.join(A, 'marca', 'rosina-' + n + '.webp')))
