#!/usr/bin/env python3
"""Arma probador.html: una página para elegir colores, letra, forma, textos y secciones viendo la tienda.
Usa los mismos archivos que la tienda (partes/ y tienda.css), así lo que se ve es lo que sale.
Uso: python3 hacer_probador.py     (volver a correrlo si cambia el diseño)
"""
import base64, json, re
import preparar as P

R = P.RAIZ
leer = lambda f: (R / f).read_text(encoding='utf-8')
b64 = lambda f: base64.b64encode((R / 'sitio/fonts' / f).read_bytes()).decode()
plantilla = leer('partes/plantilla.html')
cuerpo = plantilla[plantilla.index('<svg width="0"'):plantilla.index('</body>')]
cuerpo = re.sub(r'<dialog.*?</dialog>', '', cuerpo, flags=re.S)
articulos = P.leer_articulos(borradores=True)
ultimos = ''.join(P.tarjeta_articulo(a, 'h3') for a in articulos[:3])
todos = ''.join(P.tarjeta_articulo(a, 'h2') for a in articulos)
contenido = lambda f: re.sub(r'<!--PAGINA .*?-->\s*', '', leer(f'sitio/{f}'), count=1, flags=re.S).replace('[[ARTICULOS]]', todos)
dibujo = lambda t: re.sub(r'\[\[DIBUJO:(\w+)\]\]', lambda d: leer(f'partes/dibujos/{d[1]}.svg'), t)
css = re.sub(r'@font-face\{.*?\}\n', '', leer('sitio/css/tienda.css'))
css = css.replace(':root{', ':host{').replace('\nhtml{scroll-behavior:smooth}', '').replace('\nbody{', '\n.cuerpo{').replace('min-height:100vh;', '')
css = css.replace('@media(max-width:', '@container (max-width:')  # así responde al ancho de la vista y no al de la pantalla
base = P.leer_config(R / 'pruebas/configuracion-ejemplo.txt')
P.derivar(base)
jabon = re.search(r"var JABON = '(.*?)';", leer('sitio/js/tienda.js'))[1]
fuentes = '@font-face{font-family:"Hanken Grotesk";font-weight:400 800;src:url(data:font/woff2;base64,%s) format("woff2")}' % b64('hanken-grotesk-latin.woff2')
fuentes += ''.join('@font-face{font-family:"T-%s";font-weight:100 900;src:url(data:font/woff2;base64,%s) format("woff2")}' % (k, b64(v[1] + '-latin.woff2')) for k, v in P.LETRAS.items())
paginas = {'inicio': contenido('index.html'), **{x: contenido(f'{x}/index.html') for x in ('tienda', *P.PAGINAS)}, 'articulo': P.pagina_articulo(articulos[0])}
datos = {'cuerpo': dibujo(cuerpo), 'paginas': {k: dibujo(v) for k, v in paginas.items()},
         'secciones': {s: dibujo(leer(f'partes/inicio/{s}.html').replace('[[ULTIMOS]]', ultimos)) for s in P.SECCIONES}, 'css': css, 'jabon': jabon,
         'letras': {k: v[2] for k, v in P.LETRAS.items()}, 'formas': P.FORMAS, 'base': base}
salida = leer('partes/probador.html').replace('/*FUENTES*/', fuentes).replace('/*DATOS*/', json.dumps(datos, ensure_ascii=False).replace('<', '\\u003c'))
cabeza = '<!DOCTYPE html>\n<html lang="es-CO"><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">\n'
(R / 'probador.html').write_text(cabeza + salida, encoding='utf-8')
print('Listo: probador.html', len(salida) // 1024, 'KB')
