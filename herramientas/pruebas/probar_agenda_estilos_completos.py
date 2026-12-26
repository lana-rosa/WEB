"""Ninguna pieza de la agenda se queda sin diseño (26-dic-2026). El 25-dic, al reescribir css/agenda-tarjetas.css, se borraron por error los estilos de varias
   piezas y ninguna prueba lo notó. Si aquí falla una clase, su estilo desapareció de los .css. Uso: python3 herramientas/pruebas/probar_agenda_estilos_completos.py (sin servidor)"""
import re, glob, os, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
css = ''.join(open(f, encoding='utf-8').read() for f in glob.glob(os.path.join(R, 'css', 'agenda*.css')) if 'oscuro' not in f) + ''.join(re.findall(r'<style[^>]*>(.*?)</style>', open(os.path.join(R, 'agenda-rosina.html'), encoding='utf-8').read(), re.S))
css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
PIEZAS = '''sub-pestanas sub-pestana pp-propios pp-lista pp-item pp-nombre pp-meta pp-abrir pp-vacio dp-parte dp-mas dp-fotos-caja dp-fotos-rejilla dp-foto dp-fotos-msg dp-fotos-vista
dib-resumen dib-mini dib-resumen-txt dib-cerrado herr-plegable tienda-plegable promo-linea promo-enlace ped-cat ped-cat-aviso cl-nota-compras cl-perfil cl-historial rc-cab rc-form rc-sug
vs-hoja vs-mas pn-boton pn-fila hoja-sencilla lista-sencilla pd-agregar pd-listo pd-mas pd-basico pd-grupo ficha-cab ficha-chip ficha-barra bus-res pl-ver'''.split()
faltan = [c for c in PIEZAS if not re.search(r'\.' + re.escape(c) + r'(?![\w-])', css)]
print('%d piezas revisadas, %d sin diseño. %s' % (len(PIEZAS), len(faltan), ' '.join(faltan))); sys.exit(1 if faltan else 0)
