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

## 8. Copia de prueba (23-dic-2026; lista, sin subir)
- `herramientas/hosting/`: `worker.js`, `wrangler.toml` (`lanarosa-web-prueba`, solo `*.workers.dev`) y `armar_sitio.sh --prueba` (mismas exclusiones y `noindex`). Se sube a mano con `.github/workflows/publicar-prueba-cloudflare.yml`.
- Probada en local contra la web publicada: 882 direcciones con el mismo estado, destino y contenido, salvo lo que sigue. 10 páginas en 390 y 1280 px sin errores ni desbordes. Los sonidos responden por partes (206), que iPhone necesita.
- Diferencias aceptadas: `/productos` da 404 directo (hoy redirige a `/productos/`, que también da 404) y nombres equivalentes de tipo de archivo (mp3, zip, js, json).
- 🔴 **`/precios.html` se modifica en Cloudflare:** la web publicada trae la tabla de precios de las 77 piezas y un `ItemList` que no están en el repositorio (36.824 → 78.792 bytes). Todo indica un Worker con ruta en esa dirección, sin documentar aquí. Antes del cambio: saber quién lo mantiene y comprobar que siga funcionando con el sitio en Workers (o pasar esa tabla al repositorio).
- **Respuesta de ERP Menú/Interfaz (23-dic-2026):** no tiene acceso a Cloudflare ni el código. Posible origen, sin verificar: el Worker `lana-rosa-os-pos` (ventas; código solo en el panel, con acceso a Supabase). Se confirma en el panel: lanarosacrochet.com → Workers Routes y Rules → Snippets. Pedido a Jennifer.
- **Origen confirmado con captura de Jennifer (23-dic-2026):** el Worker `lana-rosa-web-agentes` tiene las rutas `lanarosacrochet.com/*` y `www.lanarosacrochet.com/*`, o sea que TODA la web pasa por él. En la web publicada se observan dos funciones: la tabla y el `ItemList` de `/precios.html`, y responder en Markdown a quien pide `Accept: text/markdown` (lo promete `llms.txt`). Su código no está en el repositorio. Antes del cambio: conseguirlo, guardarlo en `herramientas/hosting/` y decidir si se conserva delante o se une a `worker.js`.
- **Resuelto (23-dic-2026):** Jennifer mandó el código. Respaldo exacto en `herramientas/hosting/respaldo-lana-rosa-web-agentes.js` y unido a la copia en `agentes.js`. Además de la tabla y el Markdown, hace www → sin www y las direcciones `/about`, `/contact`, `/privacy` y `/pricing`. Comparado con la web: 882 direcciones, 143 páginas y rutas en Markdown y las direcciones cortas, iguales; la única diferencia de contenido son 367 bytes del medidor de Cloudflare, que Cloudflare agrega solo en el dominio.
- **En el cambio real (paso 5):** al conectar el dominio al Worker nuevo hay que quitar las dos rutas de `lana-rosa-web-agentes` (si no, el código correría dos veces). No borrar ese Worker: para volver atrás se restauran las rutas junto con el DNS. El límite gratis de peticiones se gasta menos que hoy, porque imágenes, estilos y programas ya no pasan por el código.
- **Copia subida (23-dic-2026, con el sí de Jennifer):** https://lanarosa-web-prueba.saralmunoz1301.workers.dev (noindex). Token de 30 días, solo Workers Scripts: Edit, en los secretos de GitHub. Comparada con la web: 882 direcciones iguales en estado, destino y contenido salvo `/productos`; 77 productos y carrito bien; velocidad parecida. No se probó en ella el inicio de sesión ni el pago, que dependen del dominio.
- **Falta para el cambio real (🔴, requiere otro sí de Jennifer):** que ella vea la copia; confirmar límite gratis y uso comercial de Workers; método de verificación de Search Console; captura de los registros DNS; permisos extra del token (rutas y dominio) o hacerlo ella en el panel.

## 9. Preparación del cambio real (23-dic-2026, hilo «Pasar la web a Cloudflare»; 🔴 el cambio NO está aprobado)
**Confirmado en la documentación oficial**
- GitHub Pages: no permitido para negocio en línea o tienda; no aparece ninguna excepción por pagar.
- Workers gratis: 100.000 peticiones al día que pasen por el código (se reinicia a las 7:00 p. m. de Colombia); los archivos estáticos son gratis y sin límite. Plan de pago: mínimo US$5 al mes, 10 millones al mes.
- Al pasarse del límite, lo que va por `run_worker_first` (nuestras páginas) responde con error 429 hasta el reinicio; no hay cobro automático documentado, la web deja de mostrar páginas. Hoy también existe el límite: `lana-rosa-web-agentes` recibe `/*`.
- Medido a 390 px, peticiones al dominio por visita, hoy → después: inicio 30 → 2, tienda 46 → 1, Mercería 22 → 1, Personaliza 45 → 1, Revista 30 → 1, agenda 215 → 1. El cambio aleja el límite; no lo empeora.
- Uso comercial: el contrato de Cloudflare no lo prohíbe en lo gratis. Sí prohíbe (2.2.1 h) procesar o recoger datos de tarjetas en un sitio con servicios gratis. Aquí la tarjeta se escribe en `checkout.wompi.co`, no en la web (`crear-pago-wompi.ts`), así que por lectura propia no aplica; **Cloudflare no lo confirma por escrito**. No poner nunca un formulario de tarjeta propio sin revisar esto. El dominio ya usa Cloudflare gratis o de pago hoy: esta condición no nace con la mudanza.

**No se pudo ver desde aquí:** qué plan tiene la cuenta, cuántas peticiones al día usa y los registros DNS (sin acceso al panel). Jennifer manda capturas.

**Listo:** `herramientas/hosting/wrangler-real.toml` (`lanarosa-web`, sin dirección pública; armado de prueba con `--dry-run` correcto, sin subir). Se arma con `armar_sitio.sh` **sin** `--prueba` (si no, la web real pediría a Google no aparecer).

**Orden propuesto, para volver atrás en minutos**
1. Capturas de Jennifer: DNS, Workers Routes y Metrics de `lana-rosa-web-agentes`.
2. 🔴 Subir `lanarosa-web` (sin dominio) y añadir a `publicar-sitio.yml` un trabajo que lo suba en cada publicación: `armar_sitio.sh` y `npx wrangler@4.177.0 deploy -c wrangler-real.toml` en `herramientas/hosting`. **Sin esto, los productos que se actualizan a diario no llegarían a la web nueva.** Renovar la llave (vence hacia el 22-ene-2027).
3. 🔴 **Etapa A:** en Workers Routes, pasar `lanarosacrochet.com/*` y `www.lanarosacrochet.com/*` de `lana-rosa-web-agentes` a `lanarosa-web`. No se toca el DNS. Volver atrás = devolver las dos rutas. Falta comprobar que las rutas sirvan bien los archivos estáticos: probar antes en un subdominio sin uso.
4. Revisar según el paso 6 de la sección 4, con una compra real de Jennifer.
5. 🔴 **Etapa B, dos semanas después:** cambiar las rutas por dominio propio (Custom Domain, lo que Cloudflare recomienda cuando el Worker es el origen), dejar `www` con su redirección y apagar GitHub Pages. Un CNAME existente en ese nombre impide crearlo: mirar la captura.

**Copia de prueba:** subida otra vez el 23-dic desde `5fb85fb` (menú sin recuadros). Comparada con la web: 143 direcciones con el mismo estado y contenido (en `/merceria` solo cambia el cuerpo de la redirección, que nadie ve).
- **Capturas de Metrics de Jennifer (25-dic-2026, últimas 24 h, `lana-rosa-web-agentes`):** 2.040 peticiones (2 % del límite gratis de 100.000), 0 errores; CPU P99 5,2 ms (límite gratis 10 ms). El periodo anterior daría unas 24.600 peticiones y unos 21 ms de CPU P99 (calculado de los porcentajes): alcanza en peticiones; vigilar la CPU los primeros días. Es un solo programa: el límite es de toda la cuenta y también suma `lana-rosa-os-pos` y otros. El plan de la cuenta no se ve en las capturas.
- **Los 339 «404» de ese día:** casi todos caen en los tres picos de tráfico (7:45 a. m., 4:45 p. m. y 3:00 a. m.), con más peticiones desde Singapur, Seattle, Bombay y Zúrich; parecen robots, sin comprobar porque la captura no muestra direcciones. Revisado el 25-dic: 16 páginas publicadas sin ningún archivo faltante. `/favicon.ico` y `/apple-touch-icon.png` sí dan 404 (las páginas declaran su ícono, pero algunos robots piden esas direcciones): mejora opcional.
- **DNS actual (capturas de Jennifer, 25-dic-2026; 17 de 17 registros; dominio en plan Free). Sirve para volver atrás:**

  | Nombre | Tipo | Contenido | Proxy | ¿Se toca? |
  |---|---|---|---|---|
  | @ | A | 185.199.108.153 · 185.199.109.153 · 185.199.110.153 · 185.199.111.153 (4 registros) | Sí | Etapa A no; etapa B sí |
  | www | CNAME | lana-rosa.github.io | Sí | Etapa A no; etapa B sí |
  | larova | CNAME | lana-rosa-erp.pages.dev | Sí | **Nunca** (ERP) |
  | send, rsend | CNAME | send.forge.rmta.net, rsend-sae1.forge.rmta.net | No | **Nunca** (envío de correos, por lo que parece de Resend) |
  | @ | MX | mx.zoho.com (10), mx2.zoho.com (20), mx3.zoho.com (50) | No | **Nunca** (correo) |
  | @, _dmarc, resend._domainkey, zmail._domainkey | TXT | SPF y verificación de Zoho, verificación de Google, DMARC, llaves de correo (valores cortados en la captura) | No | **Nunca** |

  - **Etapa A: no cambia ningún registro**, solo las dos rutas. La vuelta atrás escrita sirve tal cual: devolver las rutas; el DNS sigue apuntando a GitHub.
  - Etapa B: antes, exportar el DNS (botón Export: guarda los valores completos). Vuelta atrás: quitar el dominio propio, volver a crear los 4 A y el CNAME de www con proxy y devolver las rutas; solo sirve mientras GitHub Pages siga publicado.
  - La verificación de Google está por DNS (TXT): la mudanza no la afecta.
  - Falta ver Workers Routes completo (puede haber otras rutas además de las dos conocidas).

## 10. Ensayo (25-dic-2026; sí de Jennifer SOLO para el ensayo, no para el cambio real)
- `.github/workflows/publicar-cloudflare.yml` sube `lanarosa-web` después de cada publicación del sitio (también tras la actualización diaria de productos). Sin dominio ni dirección pública. Si falla, no afecta la web. Usa la llave que vence hacia el 22-ene-2027: renovarla antes.
- `worker.js` pide a Google no mostrar ninguna dirección distinta de `lanarosacrochet.com` (probado en local con los dos nombres).
- **Pasos de Jennifer en el panel (guiados):** 1) DNS → Add record: tipo A, nombre `ensayo`, contenido `192.0.2.0`, proxy encendido. 2) Workers Routes → Add route: `ensayo.lanarosacrochet.com/*` → `lanarosa-web`. Nada más se toca.
- Después: comparar todas las direcciones con la web, revisar imágenes, estilos y sonidos, 390 y 1280 px, y devolver una ruta de prueba para ensayar la vuelta atrás. No comprar ni iniciar sesión ahí (datos reales). Al final, borrar la ruta y el registro `ensayo`.
- **Resultado (25-dic-2026):** Jennifer creó el registro y la ruta (en el panel, las rutas están en la pestaña **Domains** del programa; quedó «Fail closed»). Las rutas sí sirven los archivos estáticos. Contra la web real: 305 páginas y direcciones, 304 iguales (solo `/productos` sin barra, que da 404 directo; hoy redirige a `/productos/`, que también da 404); 1.268 archivos idénticos a los del repositorio; 11 páginas en texto para inteligencias artificiales, iguales; sonidos por partes (206) bien; 10 páginas a 390 y 1280 px sin errores, faltantes ni desbordes; cabeceras de seguridad presentes; velocidad igual (~0,08 s).
- Corregido tras el ensayo: `armar_sitio.sh` hace que el navegador guarde imágenes, estilos y programas 4 horas, como hoy (Cloudflare los revisaba en cada visita).
- **No se probó, porque depende del dominio real o de datos reales:** inicio de sesión, pago, Rosina y Turnstile. Se revisan apenas se haga el cambio.
- **Cambio real (🔴, espera el sí de Jennifer):** en Domains de `lana-rosa-web-agentes`, quitar las rutas `lanarosacrochet.com/*` y `www.lanarosacrochet.com/*`, y agregarlas en `lanarosa-web`. Entre un paso y otro la web sale de GitHub sin la tabla de precios, así que nunca queda caída. Volver atrás: lo mismo al revés.

## 11. Cambio real hecho (25-dic-2026, con el sí de Jennifer)
- Jennifer pasó `lanarosacrochet.com/*` y `www.lanarosacrochet.com/*` de `lana-rosa-web-agentes` (queda sin rutas; **no borrarlo**) a `lanarosa-web`. El DNS no cambió. Se le pidió «Fail open»; la captura no muestra cuál quedó.
- Verificado en lanarosacrochet.com: ya no responde GitHub; 1.268 archivos idénticos; 305 páginas y direcciones bien (`/precios.html` con su tabla en vivo); 54 en texto para inteligencias artificiales; sin `noindex`; cabeceras de seguridad; `http://` y `https://www` redirigen; 10 páginas a 390 y 1280 px sin errores; 77 productos, carrito y formulario de pago abren; Google recibe la dirección de regreso correcta; Rosina abre y su servicio acepta el dominio.
- **Pruebas de Jennifer (25-dic):** inicio de sesión, Rosina y compra real, bien. Pedido `LRW-2026-0019-973C` ($20.000, Nequi): pagado, recibo enviado, `PED-2026-00612` en el ERP, en preparación y con su asiento. El inventario no bajó porque el llavero de ballena ya estaba en 0 (se vende bajo pedido). **No llegó al CRM:** su base («Lana Rosa CRM») está pausada en Supabase; no tiene que ver con la mudanza.
- **Actualización diaria de productos (25-dic, 9:41 a. m.):** corrió bien, sin cambios que publicar, y la web de Cloudflare quedó al día con `main`.
- **Falta:** **renovar la llave antes del 22-ene-2027 (si vence, los cambios dejan de llegar a la web)**.
- **Ensayo retirado (25-dic):** Jennifer borró la ruta y el registro `ensayo`. Comprobado en el DNS público: `ensayo` ya no existe; siguen bien la web, `www`, `larova`, `send`, `rsend`, los 3 MX de Zoho y los TXT (SPF, DMARC, llaves de correo, Google).
- **Vuelta atrás:** en Domains de `lanarosa-web` quitar las dos rutas y agregarlas en `lana-rosa-web-agentes`.
- Hacia el 8-ene-2027: decidir la etapa B (🔴, sección 9; NO aprobada). Mientras tanto GitHub Pages sigue publicando como respaldo.
