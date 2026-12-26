# Temas de la Revista (un artículo por semana)

Reglas: voz cercana de Lana Rosa, solo información real de la web, sin inventar testimonios ni datos.
**Nunca** Navidad, fechas de santos (incluido San Valentín) ni Halloween. Sí: Amor y amistad, Día de la madre, Día del padre, cumpleaños, graduaciones.
Cada artículo (desde el 17-oct-2026): archivo `herramientas/revista/articulos/<slug>.html` + su slug en `ORDEN` de `generar_revista.py`, luego `python3 herramientas/generar_revista.py` y `python3 herramientas/sincronizar_encabezado.py` (en `revista.html` solo está la portada de tarjetas), `BlogPosting` en el JSON-LD, enlaces a Personaliza, Tienda, Mercería, Academy o el Rincón según el tema.

## Publicados
- [x] Cómo empezar a tejer crochet desde cero (crochet)
- [x] Qué materiales necesitas para tu primer amigurumi (crochet)
- [x] Cómo pedir un amigurumi personalizado a partir de una foto (regalos)
- [x] Qué fotos enviar para que tu amigurumi personalizado quede idéntico (regalos) — 27-sep-2026
- [x] Amigurumi de tu mascota: cómo lo tejemos y qué detalles podemos incluir (regalos) — 30-sep-2026

- [x] Cómo elegir el hilo para tu amigurumi: algodón, acrílico y chenille (crochet, Mercería y Academy) — 6-oct-2026
- [x] Qué aguja de crochet usar con cada grosor de hilo (crochet, Mercería y Academy) — 6-oct-2026

- [x] Cómo leer un patrón de crochet: abreviaturas y símbolos (crochet, Academy) — 6-oct-2026
- [x] Anillo mágico paso a paso y errores comunes (crochet, Academy) — 6-oct-2026
- [x] Regalos para graduaciones hechos a mano (regalos, Tienda) — 6-oct-2026
- [x] Cuánto cobrar por tus tejidos: guía para tejedoras que venden (emprendimiento, Academy) — 6-oct-2026
- [x] Cómo cuidar y lavar tus prendas y peluches tejidos (crochet, Tienda) — 6-oct-2026
- [x] Conoce a Rosina, la ovejita de Lana Rosa (mundo Rosina) — 7-oct-2026. Se escribió solo con lo que ya dice la web; la historia de cómo nació Rosina queda pendiente de que Sara la cuente (ver PENDIENTES.md).
- [x] Errores comunes al empezar a tejer y cómo arreglarlos (crochet, Academy) — 8-oct-2026
- [x] Colores que combinan en tus amigurumis: ideas con las paletas de Rosina (crochet, Mercería y Academy) — 14-oct-2026. Los tres temas estacionales de «Próximos» no correspondían a la fecha (abril, mayo o junio, agosto); se tomó este de la lista de Mercería.

- [x] Los 5 puntos básicos del crochet que debes conocer (crochet, Academy) — 21-oct-2026. Los tres temas estacionales de «Próximos» no correspondían a la fecha; se tomó este de la lista de Academy (solo con lo que dice el glosario de Rosina). El slug se agregó a `ORDEN` de `generar_revista.py` (al principio, más nuevo primero).
- [x] ¿Cuánta lana necesito para mi proyecto? Cómo calcularla con una muestra (crochet, Mercería y Academy) — 28-oct-2026. Los tres temas estacionales de «Próximos» no correspondían a la fecha; se tomó uno de la lista de Mercería (cálculo explicado solo con lo que hace la calculadora «¿Cuánta lana?» de Rosina; el ejemplo usa sus valores de muestra).

## Próximos (en este orden)

- [ ] Ideas de regalo para el Día de la madre (regalos) — publicar en abril
- [ ] Ideas de regalo para el Día del padre (regalos) — publicar en mayo o junio
- [ ] Regalos de Amor y amistad tejidos a mano (regalos) — publicar en agosto

## Temas para la Mercería y para Academy (agregados el 6-oct-2026)
La Revista ya se puede ver por casa (`revista.html?casa=merceria` y `?casa=academy`). Hoy la Mercería tiene 2 artículos y Academy 4; estos temas llenan lo que falta (solo con información real, sin inventar):
- **Mercería:** cómo elegir la lana para un amigurumi (algodón, acrílico, chenille: qué cambia en el tejido); qué aguja de crochet usar con cada grosor de hilo; cuántos ovillos necesito para un amigurumi de 13 cm; ~~colores que combinan (con las paletas de Rosina)~~ (publicado 14-oct); ~~cómo guardar y cuidar la lana~~ (publicado 11-nov).
- **Academy:** qué se aprende en el taller "Desconecta para Conectar"; los 5 puntos básicos del crochet; errores comunes de principiantes y cómo arreglarlos; cómo leer un patrón (con el glosario de Rosina).

## Serie «Tejer para vender» (para después del 14-dic-2026; agregada el 10-nov-2026 por pedido de Jennifer)
Fuente: sección 2.2 de `herramientas/marketing-agenda/ESTRATEGIA-TEJER-PARA-VENDER.md`. **Reglas de la serie:** solo datos reales de Lana Rosa (precios, costos, fotos, experiencia propia); **sin estadísticas inventadas**; la guía «Qué tejer para vender» de Quintaesencia (Argentina) es de otra autora y solo inspira: **no copiar su texto, su checklist, su reto ni su estructura**. Cada artículo termina con un enlace suave (descarga gratis del Rincón, hoja de la agenda o taller). Se publican de a uno por semana, empezando por los dos primeros. Revista de la casa Academy (emprendimiento).
- [x] 1. «Me encanta» no es «lo compro»: cómo leer lo que dicen de tus tejidos — publicado 14-dic-2026
- [ ] 2. El Método ROSA explicado con una pieza real de Lana Rosa — **segundo**. Método propio de Lana Rosa: **R** Resuelve algo, **O** Optimiza tu tiempo, **S** Sostiene su precio, **A** te Anima a tejerla; cuatro «sí» = pieza para probar; dos o más «no» = para regalar, practicar o más adelante
- [x] 3. (publicado 23-dic-2026) Cuánto cobrar por un amigurumi en Colombia: la cuenta paso a paso, con la calculadora. Ojo: ya existe «Cuánto cobrar por tus tejidos» (6-oct); este debe ser distinto y enlazar a aquel
- [x] 4. Fotos que venden con el celular: lo que aprendimos fotografiando nuestra tienda — publicado 26-dic-2026
- [ ] 5. Cuántas piezas tejer antes de saber si se venden
- [ ] 6. Calendario de temporadas para tejedoras colombianas. **Sin Navidad, santos ni Halloween** (valores de la marca); sí Amor y amistad, Día de la madre, Día del padre, cumpleaños y graduaciones
- [ ] 7. Piezas que conviene dejar para después (y por qué no son «malas»)
- [ ] 8. Familias de productos: cómo una sola pieza se vuelve un set para regalar
Antes de escribir: revisar los datos con Jennifer (qué piezas y precios reales se pueden mostrar) y el nombre de la agenda, que está en pausa (ver `PENDIENTES.md`).

- [x] Cómo rellenar un amigurumi: cuánto relleno y cómo repartirlo (crochet, Academy) — 18-nov-2026
- [x] Cómo cambiar de color en crochet sin que se note (crochet, Academy) — 19-nov-2026
- [x] Taller en grupo o clase personalizada: cuál te conviene para aprender crochet (crochet, Academy) — 2-dic-2026. Solo con lo que dice /academy/talleres/ (datos del taller y de la clase por horas). Los temas estacionales y la serie «Tejer para vender» (después del 14-dic) no correspondían a la fecha.
- [x] 13, 15 o 20 cm: cómo elegir el tamaño de tu amigurumi personalizado (regalos, Tienda) — 9-dic-2026. Solo con tamaños y precios base de /personaliza.html. Pendiente de visto bueno de Jennifer.
