"""Rosina para «Tu amigurumi en 3D», sin borde de calcomanía y con paticas blancas (Jennifer, 31-dic-2026).
Recorta la Rosina clásica de la web (img/rosina-saludo, rosina-abrazo y rosina-corazon). Las de la agenda (rosina-hd, hojas 6 y 7) no: tienen dedos de persona.
Uso: python3 rosina-sin-borde.py (necesita Pillow, numpy y scipy)"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
A = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(A, '../../..')
POSES = {'saludo': 'saludo', 'idea': 'corazon', 'corazon': 'abrazo', 'ovillo': 'abrazo', 'tejiendo': 'abrazo', 'gancho': 'corazon', 'lupa': 'saludo', 'lista': 'corazon'}


def borde(L): return list(set(np.unique(np.r_[L[0], L[-1], L[:, 0], L[:, -1]])) - {0})


def mayor(m):
    L, n = nd.label(m); return L == 1 + int(np.argmax(nd.sum(m, L, range(1, n + 1))))


def recorte(nombre):
    i = Image.open(os.path.join(R, 'img/rosina-' + nombre + '.jpg')).convert('RGB')
    if nombre == 'corazon' or max(i.size) < 1400: i = i.resize((i.width * 2, i.height * 2), Image.LANCZOS)
    a = np.asarray(i).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    if nombre == 'corazon':  # fondo blanco: se quita lo casi blanco que toca la orilla
        L, _ = nd.label(a.min(2) > 238); m = nd.binary_erosion(mayor(~np.isin(L, borde(L))), iterations=3)
    else:  # fondo de color: se corta por el contorno café
        L, _ = nd.label(~nd.binary_closing((g < 140) & (r < 210) & (r - b < 130), iterations=2)); m = nd.binary_opening(mayor(~np.isin(L, borde(L))), iterations=3)
    al = Image.fromarray((m * 255).astype('uint8')); i = i.convert('RGBA'); i.putalpha(al); return i.crop(al.getbbox())


H = {n: recorte(n) for n in set(POSES.values())}
for n, f in POSES.items():
    alto = 640 if n == 'saludo' else 360; i = H[f]; i = i.resize((round(i.width * alto / i.height), alto), Image.LANCZOS)
    for d in (os.path.join(A, 'marca'), os.path.join(R, 'img/tu-amigurumi/marca')): i.save(os.path.join(d, 'rosina-' + n + '.webp'), quality=88, method=6)
    print(n, i.size)
