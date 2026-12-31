#!/usr/bin/env bash
# Lleva «Tu amigurumi en 3D» a la web (/tu-amigurumi/): copia los dos programas desde aquí. La página web es tu-amigurumi/index.html (se edita allá).
# Las imágenes están en img/tu-amigurumi/ (p/ y lista.js salen de empacar.js, mini/ de hornear-vestir.js). Si cambian: subir V en amigurumi.js y ?v= en la página.
set -euo pipefail; cd "$(dirname "$0")"; R=../../..; mkdir -p "$R/js/tu-amigurumi"; cp amigurumi.js qr.js "$R/js/tu-amigurumi/"
