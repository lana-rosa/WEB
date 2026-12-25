#!/usr/bin/env python3
"""Genera vendor/pdf-base.js: las fuentes de la marca (TTF fijas, letras latinas) y el logo, para armar los PDF en la página.
Uso: pip install fonttools brotli pillow && python3 en-linea/generar_base_pdf.py"""
import base64, io, json, pathlib
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from PIL import Image
AQUI = pathlib.Path(__file__).resolve().parent.parent
RAIZ = AQUI.parent.parent
b64 = lambda b: base64.b64encode(b).decode()
def fuente(archivo, peso):
    t = instancer.instantiateVariableFont(TTFont(RAIZ / 'fonts' / archivo), {'wght': peso})
    t.flavor = None
    s = io.BytesIO(); t.save(s); return b64(s.getvalue())
fuentes = {'Hanken-normal': fuente('hanken-grotesk-latin.woff2', 400), 'Hanken-bold': fuente('hanken-grotesk-latin.woff2', 700), 'DynaPuff-normal': fuente('dynapuff-latin.woff2', 600)}
im = Image.open(RAIZ / 'img/logo-lana-rosa-nuevo.webp').convert('RGBA')
s = io.BytesIO(); im.save(s, 'PNG')
(AQUI / 'vendor/pdf-base.js').write_text('/* Generado por en-linea/generar_base_pdf.py. No editar a mano. */\nwindow.LRPdfBase = ' + json.dumps({'fuentes': fuentes, 'logo': 'data:image/png;base64,' + b64(s.getvalue()), 'logoMedida': im.size}) + ';\n')
