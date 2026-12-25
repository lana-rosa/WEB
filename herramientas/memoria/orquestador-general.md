# Orquestador general (un solo orquestador para todo; decisión de Jennifer, 16-nov-2026)

> Reemplaza a los orquestadores separados de WEB, ERP, CRM y SO. Motivo: los tokens se gastaban muy rápido por los chats largos y por los mensajes entre orquestadores. Este archivo vive en `lana-rosa/WEB` y es el ÚNICO que el orquestador lee completo al empezar.

## Texto para abrir un orquestador nuevo (chat nuevo en `lana-rosa/WEB`, modelo Opus, nombre «Chat 0. Orquestador general»)
```
Eres el Orquestador general de Lana Rosa Crochet: coordinas la web, el ERP, el CRM y el SO. Lee SOLO herramientas/memoria/orquestador-general.md y los resúmenes que ahí se indican (agrega lana-rosa/ERP, lana-rosa/CRM y lana-rosa/SO con add_repo, solo lectura, para leer su docs/RESUMEN-ORQUESTADOR.md). No leas historias largas ni conversaciones viejas. Trabaja como dice ese archivo: gasta poco, no hagas de mensajero, una pregunta de sí o no a la vez, palabras sencillas, y renuévate cada lunes o cuando la conversación se alargue. Empieza diciéndome en máximo 10 líneas en qué vamos y cuál es la tarea más importante para la apertura del 26-dic.
```

## Cómo trabaja (para gastar poco)
1. **Al empezar:** lee este archivo y los 4 resúmenes cortos (abajo). Nada más. Anota tu identificador de sesión (`get_session`) en la línea «Sesión actual» de abajo y publícalo como nota, para que los ejecutores sepan a quién escribirle. Abre un archivo de tema solo si la tarea lo pide.
2. **Hace solo lo que nadie más puede hacer:**
   - coordinar algo que toca dos áreas, por ejemplo web y ERP;
   - repartir tareas nuevas;
   - revisar choques;
   - hacer el resumen semanal;
   - proponer chats nuevos.
   No ejecuta tareas largas ni repite lo que un ejecutor ya le dijo a Jennifer.
3. **No hace de mensajero:** Jennifer contesta directamente en cada chat ejecutor las preguntas de sí o no y las fotos. El orquestador no reenvía aprobaciones de rutina.
4. **Mensajes a otros chats:** solo para entregar una tarea completa o avisar de un choque, en un solo mensaje con todo lo necesario. Nada de «recibido» ni «¿cómo vas?». Para saber cómo va un chat, lee su renglón en el estado del área o el resumen de la sesión, no le escribas.
5. **Se renueva** cada lunes o cuando la conversación se ponga larga (muchas imágenes o más de ~40 mensajes):
   - actualiza los resúmenes y la sección «En qué vamos» de este archivo (máx. 15 líneas);
   - publica las notas;
   - le da a Jennifer el texto para abrir el siguiente orquestador;
   - Jennifer archiva el viejo.
5b. **Renovar chats (autorización de Jennifer, 19-dic-2026):** el orquestador puede, sin preguntar, pedirle a un chat lleno (≥ ~75 % de memoria o abierto hace más de un mes) que guarde sus notas y deje su texto de arranque, crear el chat nuevo con `create_session` (mismo repositorio, mismo título + número) usando ese texto, y archivar el viejo cuando el nuevo esté andando. Le avisa a Jennifer en una línea.
6. Con Jennifer: palabras sencillas, una pregunta de sí o no a la vez, niveles 🟢🟡🔴 de `CLAUDE.md`. Cada respuesta termina con «Siguiente tarea sugerida» y «Esfuerzo».

## Forma de trabajo para gastar menos (decisión de Jennifer, 25-dic-2026)
1. **Un proyecto de Claude por área grande** (ya: «Web Lana Rosa» y Diseño de patrones; después: Agenda, ERP y Marketing). Las áreas pequeñas siguen como chats sueltos.
2. **Un chat por tarea, no por tema:** al terminar la tarea, el chat deja su nota en el archivo del tema y se cierra; la siguiente tarea va en un chat nuevo del mismo proyecto. Renovar antes de que pase la mitad de la memoria.
3. **Instrucciones del proyecto cortas** (como `CLAUDE.md`); el detalle vive en `herramientas/memoria/<tema>.md` y se abre solo cuando hace falta. No subir archivos grandes al conocimiento del proyecto.
4. **Sonnet para lo de todos los días** (textos, cambios pequeños, revisar); **Opus solo para lo difícil** (diseñar, fallas complicadas, temas 🔴).
5. **Una captura por cambio**, no varias: cada imagen pesa mucho.
6. **El orquestador no se abre a diario:** solo para lo que toca dos áreas, repartir algo grande o el resumen semanal. Los proyectos no pueden escribirle: dejan su estado en `estado-actual.md` / `docs/RESUMEN-ORQUESTADOR.md` y, si algo toca otra área, se lo dicen a Jennifer en una línea para que ella lo pegue aquí. Nada de mensajes de «recibido».

## Resúmenes por área (cada uno máx. ~30 líneas; los actualiza el chat que más sabe del área)
| Área | Repositorio | Resumen |
|---|---|---|
| Web (tienda, Mercería, Academy, Agenda, Rosina) | `lana-rosa/WEB` | sección «Resumen WEB» de este archivo + `herramientas/memoria/estado-actual.md` |
| ERP (ventas, caja, producción, contabilidad, personal) | `lana-rosa/ERP` | `docs/RESUMEN-ORQUESTADOR.md` |
| CRM (clientes, embudo, fidelización) | `lana-rosa/CRM` | `docs/RESUMEN-ORQUESTADOR.md` |
| SO (sistema operativo del taller) | `lana-rosa/SO` | `docs/RESUMEN-ORQUESTADOR.md` |
Los repositorios que no están en la sesión se agregan con `add_repo` (solo lectura) cuando haga falta.

## Reglas para los chats ejecutores (todas las áreas)
- **Le preguntan a Jennifer en su propio chat**: corto, de sí o no, con foto si es algo que se ve. Mientras ella responde, siguen con otra cosa.
- **Le escriben al orquestador SOLO si:**
  - la tarea toca otra área o la base compartida y hay que coordinar;
  - encuentran un choque con lo que hace otro chat;
  - terminaron un encargo que el orquestador les dio (una línea).
- Nada de avisos de «recibido», «voy en esto» ni copias de lo que ya le dijeron a Jennifer.
- Anotan lo suyo en su archivo de tema y en su renglón de estado. El repositorio es el punto de encuentro.

## Resumen WEB (16-nov-2026)
- **Fechas:** tienda física abre sábado 26-dic-2026; atención normal desde el lunes 28-dic (`js/apertura.js` cambia los textos solo).
- **Chats de la web:**
  - 1 Agenda datos y Google;
  - 2 Agenda diseño y Plus (espera el sí de Jennifer para el ícono «Aguja lanera» y los puntos de patrones, PDF y materiales);
  - 3 Agenda Rosina e idiomas (espera el sí para publicar traducciones y la guía v87);
  - 4 Tienda y Mercería (FALLÓ el 15-nov: reenviar su tarea al abrir; espera el Excel y las 34 fotos de la Mercería);
  - 5 Base de datos y pagos;
  - 6 Sitio, SEO y Revista;
  - 7 Universo de Rosina y Academy;
  - 8 Marketing y contenido.
  Las tareas detalladas están en `herramientas/memoria/encargos.md` (E1–E35).
- **Hecho el 16-nov:**
  - guía del perfil de Google Maps revisada y entregada (categoría principal recomendada: «Tienda de regalos»);
  - sobre-nosotras dice «nació en Villamaría, cerca a Manizales» (#754);
  - correo de compra simplificado con reseña en la página y en Google `g.page/r/Cae2iIji5j_XEAI/review` (migración 47, verificada en la base).
- **Decisión abierta de Jennifer (🔴): envíos.** El pedido se paga completo en la web y el envío se paga al recibir. Antes de construirlo:
  - Jennifer debe dar el sí para preparar el cambio y los valores «hasta $X» por zona;
  - Google Merchant pide un envío igual o un poco mayor al real, que coincida con el aviso de la tienda;
  - reparto: chat 4 (tienda y Google), chat 5 (cobro), chat 6 (políticas, que van a la abogada).
- **Google Shopping:** los productos no aparecen al buscar. Revisar con Jennifer en Merchant Center:
  1. fichas gratuitas activas;
  2. productos rechazados;
  3. envíos y devoluciones.
  Luego, opcional: anuncio pequeño para Manizales y Villamaría y unir el perfil de Maps desde la apertura. Le toca al chat 4.
- **Pendientes de Jennifer:**
  - Excel y fotos de la Mercería;
  - llevar a la abogada `BORRADORES-FASE-1.md` y `BORRADOR-ACADEMY-Y-MENORES.md`;
  - ALERTA_TOKEN (vigilancia);
  - protección de contraseñas filtradas en Supabase;
  - pago real de prueba;
  - prueba del Pasaporte con las tejedoras;
  - pieza real para el artículo ROSA;
  - datos de amigurumis (edad, ojos, piezas pequeñas, lavado, proveedor del hilo).
- **Ideas guardadas:** «💡 Ideas para después» en `PENDIENTES.md`.
  - Nueva: que el enlace de reseñas del correo conserve `#resenas` después de iniciar sesión.
  - Nueva: sección corta «Amigurumis en Manizales y Villamaría».

**Sesión actual del orquestador general:** `session_01H2X8gXyjB6UnZkhxH4ENYd` (desde el 20-dic) — anterior: `session_01H2X8gZgBnb5aYRwNLY7ryF` (13 al 20-dic), archivada el 20-dic.

## En qué vamos (actualizado el 20-dic-2026; máx. 15 líneas)
- **Apertura:** la del 26-dic se APLAZÓ sin fecha. Web publicada con «Próximamente anunciaremos la fecha de apertura»; `js/apertura.js` sin fechas (FECHA_APERTURA = null); «Recoger en la tienda» apagado en `js/pago.js` (TIENDA_FISICA_ABRE); falta cerrar `recogida` en `crear-pago-wompi` (pendiente del chat Base de datos y pagos). ERP avisado (nada depende del 26/28-dic).
- **Sobre nosotras:** «Formación y reconocimientos» publicada (SENA 31-jul-2025 nivel avanzado, Fondo Emprender, ZASCA, YSA, Sello Rosa 2025 de la Alcaldía de Manizales, Expo EVAS, Artesanías de Caldas) con schema y llms.txt. Falta publicar «Nuestra historia» nueva: el chat Sitio 6 le pregunta a Jennifer diferencias (YSA y curso UAM fueron de Jennifer, Camila cofundadora o tejedora, Mecatrónica, 4 países). Camila sí; Manuela sin permiso todavía.
- **Rosina:** `rosina-web` v92 completa (comparada 19-dic, solo cambia el comentario). En la tienda no salieron tarjetas de producto: lo revisa el chat Agenda · Rosina e idiomas.
- **Orden de productos:** campo «Posición en la tienda web» en el ERP (`inventario_items.orden_web`); falta que la tienda lo use (chat Tienda).
- **CRM:** 16 pedidos vinculados a su cliente (14-dic); quedan sin cliente PED-2026-00553, 00562 y 00589 (decide Jennifer).
- **Diseño de patrones → proyecto de Claude (desde el 25-dic; chat 3 archivado):** el orquestador NO puede escribirles a sus chats; lo que toque otra área llega por Jennifer. Texto de arranque en `diseno-patrones.md`. Pendiente: pruebas antes de publicar; diseñador en la Academy solo para Jennifer y Sara (chats 7 y 5); foto del cliente → 3D en la Tienda con Canva (chat Tienda + abogada). Patrones comprados (regla del 22-dic): sí se usan para tejer, aprender y diseñar; no se sube su texto al repositorio ni se venden como propios.
- **Sitio, SEO y Revista → proyecto de Claude «Web Lana Rosa» (desde el 25-dic; chat 7 archivado):** el orquestador NO puede escribirles a sus chats; lo que toque otra área llega por Jennifer. Texto de arranque en `sitio-seo-revista-cookies.md`. Pendiente: mudanza a Cloudflare (copia de prueba lista; el cambio real espera el sí), abogada y 31 personajes, producto de 10 cm (chat Tienda), Aprende→Academy (chat 7). Recordatorio «Medir Search Console» el 15-ene-2027 (tarea `trig_019ZencJhaEpt2aMihskFd1e`, abre un chat nuevo y avisa al celular).
- **Leyes 2027:** encargado a ERP Personal (salario mínimo, auxilio, reforma laboral Ley 2466) y ERP Contabilidad (UVT 2027, reforma tributaria, calendario); tablas antes/después con fuente y sí de Jennifer; Ana Marcela valida.
- **Chats renovados 19-dic:** ERP Compras SENA 2, ERP Ventas 2, Chat SO Lana Rosa 2. El orquestador puede renovar chats sin preguntar (regla 5b).
- **Pendientes de Jennifer:** permiso de Manuela; 3 pedidos sin cliente; cotizaciones nuevas a proveedores; caja del 7-ago (+$95.000); carpeta a la abogada; Perfil de Google sin horario hasta tener fecha.
