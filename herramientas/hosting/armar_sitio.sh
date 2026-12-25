#!/usr/bin/env bash
# Arma _site con las mismas exclusiones de .github/workflows/publicar-sitio.yml. Con --prueba, además pide a Google que no la indexe.
set -euo pipefail
cd "$(dirname "$0")/../.."
rm -rf _site && mkdir _site
tar --exclude='./.git' --exclude='./.github' --exclude='./.tmp' --exclude='./_site' --exclude='./herramientas' --exclude='./node_modules' --exclude='./.wrangler' \
    --exclude='./PENDIENTES.md' --exclude='./CLAUDE.md' --exclude='./.gitignore' --exclude='*.md' --exclude='__pycache__' -cf - . | tar -xf - -C _site
rm -f _site/CNAME _site/.nojekyll   # solo los usa GitHub Pages
for interno in herramientas PENDIENTES.md CLAUDE.md .git .github .tmp; do
  if [ -e "_site/$interno" ]; then echo "ERROR: _site/$interno no debería publicarse"; exit 1; fi
done
test -f _site/index.html && test -f _site/404.html
# El navegador guarda 4 horas las imágenes, estilos y programas, igual que hoy en lanarosacrochet.com; las páginas se revisan siempre
for c in img css js fonts modelos3d; do printf '/%s/*\n  ! Cache-Control\n  Cache-Control: public, max-age=14400\n' "$c"; done > _site/_headers
if [ "${1:-}" = "--prueba" ]; then printf '/*\n  X-Robots-Tag: noindex, nofollow\n' >> _site/_headers; fi
echo "Archivos: $(find _site -type f | wc -l) · tamaño: $(du -sh _site | cut -f1)"
