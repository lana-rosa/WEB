#!/bin/bash
# Deja listas las carpetas que se suben a las páginas privadas. Uso: bash en-linea/preparar.sh <carpeta de salida>
# Las páginas en línea llevan todavía el dinosaurio ANTERIOR a la v15 (Jennifer no ha aprobado la v15): por eso se aplica el parche.
# Cuando la apruebe: borrar dinosaurio-anterior.patch y subir los archivos del repositorio tal cual.
# OJO modo feria: feria.html ya trae plantillas y 12 cabellos que NO están en línea (en pausa hasta que pase la feria; falta el sí de Jennifer).
set -e
A="$(cd "$(dirname "$0")/.." && pwd)"; O="${1:?falta la carpeta de salida}"; mkdir -p "$O/disenador/vendor" "$O/feria/vendor"; O="$(cd "$O" && pwd)"
for f in index.html motor.js escrito.js puntos.js plantilla.js visor3d.js tamano.js escala.js muneca3d.js persona-lr.js cuerpo-lr.js cuerpo3d.js bases.js prendas3d.js plantillas-lr.js hilo3d.js vista3d.js mover.js resumen.js texturas.js relleno.js costura.js simbolos.js silueta.js catalogo.js traductor.js ramo3d.js armado.js pdf-patron.js ficha.js canva-texto.js guia.js juego.js juego.css vendor/three.min.js vendor/jspdf.umd.min.js vendor/pdf-base.js vendor/pdf.min.js vendor/pdf.worker.min.js; do cp "$A/$f" "$O/disenador/$f"; done
mkdir -p "$O/disenador/mini"; cp "$A"/mini/b-*.webp "$O/disenador/mini/" 2>/dev/null || true # fotos de las bases (hacer_minis_bases.js)
mkdir -p "$O/disenador/juego"; cp "$A"/juego/*.webp "$O/disenador/juego/" # cabellos, logo y Rosina del formato de juego
P="$A/en-linea/dinosaurio-anterior.patch"; [ -f "$P" ] && (cd "$O/disenador" && patch -s -p1 --no-backup-if-mismatch < "$P")
for f in motor.js plantilla.js visor3d.js hilo3d.js vista3d.js catalogo.js vendor/three.min.js; do cp "$O/disenador/$f" "$O/feria/$f"; done
cp "$A/feria.html" "$O/feria/index.html"
for f in escrito.js persona-lr.js cuerpo-lr.js cuerpo3d.js prendas3d.js plantillas-lr.js muneca3d.js muneco-lr.js; do cp "$A/$f" "$O/feria/$f"; done
cp "$A/propios/base-cabezona/cabezona.js" "$O/feria/cabezona.js"; mkdir -p "$O/feria/mini"; cp "$A"/mini/*.webp "$O/feria/mini/"
echo "Listo: $O/disenador y $O/feria"
