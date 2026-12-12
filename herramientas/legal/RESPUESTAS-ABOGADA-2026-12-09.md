# Respuestas de la revisión jurídica (9-dic-2026)
Fuente: Drive de Lana Rosa, carpeta «Para la abogada (borradores 2026-12)», documentos 1.1, 2.1, 3.1, 4.1 y 5.1.
Nada se publica sin el sí de Jennifer (nivel 🔴). Cada chat toma solo su parte.

## Urgente antes de abrir
- **Guías de envío en almacenamiento público** → pasarlas a privado con enlace firmado que vence; borrarlas 30 días después de la entrega (doc 2.1 §6b; el 4.1 dice 90: preguntar a Jennifer). Chat Tienda/Mercería.
- **Política de datos** (doc 1.1 §3, 2.1 §3, 4.1 §3): responsable «Sara Loaiza Muñoz, NIT 1.055.359.694-4, nombre comercial Lana Rosa Crochet, Villamaría, Caldas» igual en todas partes; finalidades reales (cuenta, pedidos, reseñas, bono, carrito solo con autorización, Personaliza, membresía, Google); proveedores por nombre con su papel (Supabase, Resend, Zoho, Cloudflare, GitHub, Anthropic = encargados; Wompi, Meta, transportadoras = responsables propios; Google según servicio); no publicar países sin verificar; texto base del apartado 9 en doc 4.1 §3; plazos consultas 10+5 y reclamos 15+8 días hábiles; apartado propio de cookies (4 categorías). Chat 6.
- **Retracto**: devolución del dinero en máximo 15 días calendario (no 30). Personalizados: casilla con texto B del doc 2.1 §1 y §15 (dos casillas: datos y condiciones). Chat 6.
- **Galería «De la foto al amigurumi»**: no publicar las 3 fotos sin autorización escrita individual (doc 1.1 §6).
- **Fotos de Personaliza**: declaración de quien sube la foto; menores con autorización del representante.

## Antes de cobrar cada servicio
- **Membresía agenda**: segunda casilla con el texto del doc 2.1 §4a; no hace falta guardar la IP; 90 días solo para copias; probar el ciclo completo antes de cobrar.
- **Patrones PDF**: no vender todavía; licencias uso personal / comercial con crédito / sin crédito.
- **Academy (doc 3.1)**: textos listos para puntos 5, 6, 7, 8, 13 y C1–C4; constancia sin decir «certificación SENA». Jennifer decidió (9-dic): inasistencia sin aviso = una sola reprogramación dentro de 2 meses, sin devolución; informarlo claro antes del pago.
- **Chat de Rosina**: nombrar a Anthropic en el aviso (texto doc 2.1 §10); no decir «100 % seguro para bebés».
- **Nequi / Bre-B**: publicar solo tras transferencia de prueba.
- **Agenda, alergias y medidas** (doc 2.1 §16): aviso visible y confirmación antes de guardar alergias; borrar al eliminar la clienta.
- **Encuesta posventa**: es de servicio si no lleva promociones; ofrecer «no quiero más encuestas»; invitación neutral a Google.

## Técnico (LAROVA / agenda Google, doc 5.1 E30)
- Crítico: quitar `code` y `state` de los registros; pruebas reales de conectar y desconectar.
- Registro de autorizaciones con el texto oficial guardado en el servidor; desconexión que borra los archivos de Drive (appDataFolder) antes de revocar; detectar revocación externa.
- Copias en GitHub: registro de supresiones para reaplicar tras restaurar.
- Cloudflare Web Analytics: no afirmar «sin datos personales» hasta verificar.

## Otros
- RNBD: Sara como persona natural no está obligada.
- ®: no ponerlo junto a «Lana Rosa Crochet» solo ni en Mercería, Academy o Agenda. Pie sugerido en doc 2.1 §14a. Estudiar marca «Rosina».
- Contratos del equipo: incluir cesión de derechos de autor de patrones, fotos e ilustraciones (Ley 23/1982).

## Cloudflare Web Analytics, verificado (9-dic, fotos de Jennifer en Chrome DevTools)
- Encendido en modo «Automatic setup» (Cloudflare lo inyecta; nuestro código no lo carga). Panel: 135 páginas vistas / 34 visitas en 24 h.
- El envío `/cdn-cgi/rum` lleva: página visitada, navegador y sistema (`bi`), tiempos de carga, memoria, `pageloadId` aleatorio por carga y `siteToken` del sitio. Sin identificador persistente.
- No crea cookies propias. Como va al mismo dominio, el navegador adjunta las cookies que ya existan (en la prueba, `_ga` de Google Analytics, puestas tras aceptar cookies).
- Frase propuesta para la política: «Cloudflare Web Analytics mide de forma agregada las visitas y la velocidad de la página. Recibe la página visitada, el tipo de navegador y datos de tiempo de carga; no crea cookies ni identificadores que sigan a la persona entre visitas. Como en toda conexión a internet, Cloudflare recibe la dirección IP.»
- Verificado 9-dic (incógnito, aviso sin responder): lanarosacrochet.com sin ninguna cookie; `_ga` solo aparece tras «Aceptar». La entrada de Google que lista Chrome también está vacía. En la prueba la primera pintura tardó 31 s: revisar velocidad.

## DPA de Supabase revisado (12-dic, texto pegado por Jennifer; versión 2.1 del 7-dic-2026)
Frente a los 10 puntos del Decreto 1074 que pidió la abogada (doc 6.1 §1.1):
1-3 alcance, datos y finalidades: Anexo 3 (genérico: depende del cliente). 4 solo por instrucciones: §3.2. 5 seguridad: §5, §8 y Anexo 1 (AES-256, TLS 1.2, 2FA, pruebas de penetración). 6 sin fines propios: §3.3 (no vende, no publicidad, no combina). 7 subencargados: §6.2–6.3 (lista pública; aviso de 30 días solo si se suscribe; objeción en 5 días). 8 solicitudes de titulares: §7. 9 devolución y borrado: §11 (exportar; borra en 30 días, registros hasta 365). 10 incidentes: §10 (aviso en 48 h si es posible).
Ubicación §6.1: base principal y copias en la región elegida (sa-east-1, São Paulo, comprobado); metadatos, registros, telemetría y soporte pueden ir a otros países.
Para la abogada: no nombra a Colombia, pero «Applicable Data Protection Laws» incluye cualquier ley aplicable; §12.1(b) y Anexo 2 §4 aplican las cláusulas tipo adaptadas a la ley del exportador, y §4.4 obliga a firmar un acuerdo complementario si la autoridad del país adopta cláusulas propias (¿las cláusulas modelo SIC de 2025?). Se acepta con los Términos (§12.2), sin copia firmada; Supabase puede cambiarlo avisando (§15). §4(d): datos sensibles exigen consentimiento explícito (alergias de la Agenda). Informes SOC 2 solo en planes pagos (§9.2d).
Pendiente de Jennifer: suscribirse a los avisos de la lista de subencargados; guardar el PDF en la carpeta de la abogada.
Subencargados de Supabase (lista del 12-oct-2026, en Drive como «8.2»): 22 empresas; 20 en Estados Unidos (AWS y Google como alojamiento, Cloudflare, Sentry, OpenAI, GitHub para inicio de sesión del equipo, etc.), Supabase Pte. Ltd. en Singapur (soporte del marketplace) y ConfigCat en Hungría. Jennifer ya se suscribió a los avisos (12-dic). PDF del DPA en Drive como «8.».

## 6.2 y 7 revisados por el orquestador (12-dic)
Subidos por el chat 6 a la carpeta de la abogada. Jennifer aprobó 4 correcciones: frase de pagos en tienda (§2), promesas no implementadas en futuro o quitadas (§5, §6, §11, §12, §13), fila de Anthropic, devolución al siguiente día hábil si cancela Lana Rosa (Academy §8). Jennifer confirmó el contenido del kit (Academy §10). Falta: que el chat 6 avise que corrigió; luego Jennifer manda la carpeta a la abogada.
