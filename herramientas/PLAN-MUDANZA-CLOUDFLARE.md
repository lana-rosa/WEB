# Plan: pasar lanarosacrochet.com de GitHub Pages a Cloudflare (22-dic-2026)

Encargo del orquestador. **Solo plan: nada se ha cambiado.** Es 🔴 (producción y dominio): requiere el sí de Jennifer antes de cada paso marcado con 🔴.

## 1. Por qué
- Regla oficial, «GitHub Pages limits» (https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits): Pages no está pensado ni permitido como alojamiento gratuito para un negocio en línea, una tienda o un sitio dirigido sobre todo a facilitar transacciones comerciales; tampoco para enviar contraseñas o tarjetas. Confirmado con el buscador sobre docs.github.com (misma regla en «GitHub Terms for Additional Products and Features»). **La página no se pudo abrir desde este entorno:** releer el texto completo antes de decidir.
- Lo que no se sabe: si GitHub llegaría a actuar y cuándo. No hay aviso recibido que conozcamos.
- Límites de Pages: 1 GB de sitio y 100 GB al mes. Hoy: unos 1.575 archivos y 77 MB, lejos del tope.

## 2. Qué se comprobó hoy
- El dominio ya pasa por Cloudflare (server: cloudflare; detrás responde GitHub). No hay que mover el dominio ni los servidores de nombres.
- `/tienda.html` responde 200 y `/tienda` también; `/merceria` → 301 a `/merceria/`; una dirección inexistente → 404; http → https 301.
- `www.lanarosacrochet.com` no resolvió desde este entorno: confirmar en Cloudflare si existe.
- Archivo más grande: 7 MB (límite de Cloudflare: 25 MiB por archivo y 20.000 archivos en el plan gratis).
- Cabeceras de seguridad: las pone una regla de Cloudflare (SEG-06), no GitHub.

## 3. Recomendación: Cloudflare Workers con archivos estáticos, no Cloudflare Pages
- Por conocimiento previo, **sin confirmar en la documentación hoy**: Cloudflare Pages redirige `/tienda.html` a `/tienda` y no permite apagarlo. Eso cambiaría las direcciones de todas las páginas `.html`, sus canonical, el mapa del sitio y los enlaces: lo contrario de lo que conviene al SEO.
- Workers sí tiene `html_handling = "none"`, que sirve `/tienda.html` tal cual (confirmado en su documentación). Como ese modo no resuelve carpetas, hace falta un Worker pequeño: `/carpeta/` → `index.html`; `/carpeta` → 301 a `/carpeta/`; `/tienda` → el contenido de `/tienda.html`; lo demás → `404.html` con estado 404.
- Las peticiones a archivos estáticos son gratis; las que pasan por el código del Worker cuentan para el límite del plan gratis (confirmar la cifra vigente). Confirmar también en los términos de Cloudflare que el plan gratis admite uso comercial.

## 4. Pasos
1. **Preparar sin tocar la web.** `wrangler.toml` y el Worker en `herramientas/hosting/`; prueba local comparando las 133 direcciones del mapa del sitio, las redirecciones de `/productos/` y un 404 con lo que responde hoy la web.
2. 🔴 **Llave de acceso.** Jennifer crea en Cloudflare un token limitado a editar Workers y lo guarda ella como secreto en GitHub (`CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID`). Nunca por el chat. Coordinar con ERP Menú/Interfaz: es la cuenta donde vive `larova`; usar un proyecto nuevo y no tocar ese.
3. **Publicar en una dirección de prueba** (`*.workers.dev`), con `X-Robots-Tag: noindex`, desde el mismo `publicar-sitio.yml`: conserva `_site` y sus exclusiones y su revisión, y añade un paso de publicación. GitHub Pages sigue publicando igual. `actualizar-fichas.yml` y `activar-apertura.yml` llaman a ese flujo, así que no cambian.
4. **Probar en la dirección de prueba:** todas las direcciones, 404, celular y computador, aplicaciones instalables, carrito y llegada al pago. Lo que dependa del dominio (inicio de sesión, Turnstile, Wompi, Rosina, CORS de las funciones) se prueba en el paso 6.
5. 🔴 **Cambio.** Anotar antes con captura los registros DNS actuales. En hora de poca venta, conectar `lanarosacrochet.com` al Worker. No tocar MX ni TXT (correo y verificaciones).
6. **Revisar de inmediato:** inicio, tienda, Mercería, cuenta, agenda, una compra de prueba, cabeceras de seguridad, http → https, `sitemap.xml`, `robots.txt`, 404.
7. **Dos semanas en paralelo:** GitHub Pages queda publicado como respaldo. Después, 🔴 apagar Pages.

## 5. Google
- Search Console y Merchant: mismo dominio y mismas direcciones, así que no hay «cambio de dirección» ni feed nuevo. Conservar el método de verificación (el inicio no lleva etiqueta: puede ser DNS u otro; confirmarlo antes). Tras el cambio, inspeccionar 5 direcciones y mirar errores de rastreo y diagnósticos de Merchant a los 2 y 7 días.

## 6. Cómo volver atrás
- Quitar el dominio del Worker y restaurar los registros DNS anotados en el paso 5: la web vuelve a GitHub Pages, que sigue al día. Con Cloudflare delante, el cambio suele verse en minutos. Volver atrás si fallan el pago, el inicio de sesión o las páginas principales y no se resuelve en 15 minutos.

## 7. Pendiente de confirmar antes de empezar
Texto completo de la regla de GitHub; `.html` en Pages; límite gratis y uso comercial de Workers; `www`; método de verificación de Search Console; que la regla de cabeceras también se aplique a la respuesta del Worker (si no, archivo `_headers`).
