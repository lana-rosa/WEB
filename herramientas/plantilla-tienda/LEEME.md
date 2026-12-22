# Plantilla de tienda pequeña

Página para una tienda que recibe pedidos por WhatsApp. Se llena un solo archivo, `configuracion.txt`. Los pasos para abrir las cuentas están en `GUIA.md`.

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
| `pruebas/` | Configuración inventada y prueba automática: `node pruebas/probar.js` y `node pruebas/probar_probador.js` |
| `.github/workflows/` | Revisa cada cambio. Publica en GitHub Pages solo si se activa allá (no permitido para tiendas) |

## Para quien ayude con cambios
- Todo enlace interno empieza con `/`. Las fuentes van en `sitio/fonts` (licencia OFL); no se piden a Google.
- Nada secreto en los archivos. Los datos de entrega del carrito solo van en el mensaje de WhatsApp: no se guardan ni se envían a la base. La base solo abre `obtener_tienda()` al público; toda función o tabla nueva nace cerrada.
- Los datos de la base se muestran como texto, nunca como código (`el()` en `sitio/js/tienda.js`).
- **Falta a propósito:** pago dentro de la página, cuentas de clientes (los favoritos quedan solo en el aparato), aplicación instalable, bono de bienvenida y descuento automático de existencias. El pago necesita una función en Supabase que calcule el total con los precios de la base, no con los del navegador.
