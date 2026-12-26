# Plantilla de tienda pequeña

Página para una tienda que recibe pedidos por WhatsApp y, si se prende, pagos en línea con Wompi. Se llena un solo archivo, `configuracion.txt`. Los pasos para abrir las cuentas están en `GUIA.md`.

| Archivo | Para qué |
|---|---|
| `configuracion.txt` | Todos los datos de la tienda |
| `sitio/` | Las páginas. La primera línea de cada una tiene su título y descripción |
| `partes/plantilla.html` | Encabezado, menú y pie, iguales en todas |
| `partes/inicio/` | Las secciones del inicio. Se ordenan o se quitan en `SECCIONES` |
| `articulos/` | El blog: un archivo de texto por artículo |
| `probador.html` | Se abre con doble clic: elige colores, letra, forma, textos y secciones, y da el texto para `configuracion.txt` |
| `hacer_probador.py` | Vuelve a armar el probador. Se corre si cambian `partes/` o `tienda.css` |
| `preparar.py` | Une todo y deja la página lista en `_site` (también crea el sitemap) |
| `base-de-datos/` | Lo que se corre una vez en un proyecto nuevo de Supabase |
| `funciones/pagos.ts` | La función de Supabase que crea el pedido, arma el pago de Wompi y recibe sus avisos. Si están las claves de Resend, le escribe a la dueña con cada venta |
| `pruebas/` | Configuración inventada y prueba automática: `node pruebas/probar.js` y `node pruebas/probar_probador.js`. Del pago: `pruebas/probar_pagos.sh` (necesita PostgreSQL) y `node --experimental-strip-types pruebas/probar_funcion.mjs` |
| `wrangler.toml` | Le dice a Cloudflare (Workers) que publique `_site`. El nombre debe ser igual al del proyecto allá |
| `.github/workflows/revisar.yml` | Revisa cada cambio en GitHub. No publica: eso lo hace Cloudflare |

## Para quien ayude con cambios
- Todo enlace interno empieza con `/`. Las fuentes van en `sitio/fonts` (licencia OFL); no se piden a Google.
- Nada secreto en los archivos. En el pedido por WhatsApp, los datos de entrega solo van en el mensaje. Se guardan únicamente si la persona paga en línea. La base solo abre `obtener_tienda()` al público; toda función o tabla nueva nace cerrada.
- Los datos de la base se muestran como texto, nunca como código (`el()` en `sitio/js/tienda.js`).
- **Pago (`PAGO_EN_LINEA`):** el navegador manda productos, cantidades y datos de entrega. El precio sale de la base (`crear_pedido`), el envío de `tarifas.json` (lo arma `preparar.py`) y el estado solo lo cambia el aviso firmado de Wompi (`registrar_pago`, que se puede repetir). Las funciones de pedidos solo las puede llamar la función del servidor.
- **Falta a propósito:** correo de confirmación para quien compra, cuentas de clientes (los favoritos quedan solo en el aparato), aplicación instalable y bono de bienvenida. El pago nunca se ha probado con una cuenta real de Wompi.
