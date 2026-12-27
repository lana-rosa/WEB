# Orquestador general (un solo orquestador para todo; decisión de Jennifer, 16-nov-2026)

> Reemplaza a los orquestadores separados de WEB, ERP, CRM y SO. Motivo: los tokens se gastaban muy rápido por los chats largos y por los mensajes entre orquestadores. Este archivo vive en `lana-rosa/WEB` y es el ÚNICO que el orquestador lee completo al empezar.

## Texto para abrir un orquestador nuevo (chat nuevo en `lana-rosa/WEB`, modelo Opus, nombre «Chat 0. Orquestador general»)
```
Eres el Orquestador general de Lana Rosa Crochet: coordinas la web, el ERP, el CRM y el SO. Lee SOLO herramientas/memoria/orquestador-general.md (sobre todo «Forma de trabajo para gastar menos» y «En qué vamos») y los resúmenes que ahí se indican (agrega lana-rosa/ERP, lana-rosa/CRM y lana-rosa/SO con add_repo, solo lectura, para leer su docs/RESUMEN-ORQUESTADOR.md). No leas historias largas ni conversaciones viejas. Anota tu identificador en «Sesión actual», publícalo como nota y archiva el orquestador anterior. Gasta poco, no hagas de mensajero, una pregunta de sí o no a la vez, palabras sencillas. Empieza diciéndome en máximo 8 líneas en qué vamos y cuál es la tarea más importante ahora.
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
ERP, CRM y SO son **privados** desde el 27-dic-2026 (los cambió Jennifer; CRM y SO se publican en Cloudflare: `lanarosa-crm` y `lanarosa-so`). Para leerlos: `add_repo` con `access: "push"` (el acceso de solo lectura ya no sirve); el orquestador solo lee.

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

**Sesión actual del orquestador general:** `session_01H2X8gZU5muShmcZ69BE8FL` (desde el 26-dic-2026) — anterior: `session_01H2X8gXyjB6UnZkhxH4ENYd` (20 al 26-dic).

## En qué vamos (actualizado el 26-dic-2026; máx. 15 líneas)
- **Apertura de la tienda física:** sin fecha. «Recoger en tienda» cerrado en la página; falta cerrarlo en el servidor (Base de datos y pagos 2, con el sí de Jennifer).
- **Web:** desde el 25-dic sale de Cloudflare (`lanarosa-web`). Sitio, SEO y Revista se trabajan en el proyecto «Web Lana Rosa» (el orquestador no puede escribirle). Recordatorio «Medir Search Console» el 15-ene-2027 (`trig_019ZencJhaEpt2aMihskFd1e`).
- **Diseño de patrones:** en su propio proyecto de Claude desde el 25-dic.
- **Aventura de Rosina → novela visual «la granja tejida»:** chat `session_01H2X8gY4BodiDawFsiabz6W`; etapas 1 y 2 en página privada, nada publicado (rama `claude/granja-tejida-etapa1`); espera el visto bueno de Jennifer; Rosina y menores = 🔴, experta y abogada antes de lanzar.
- **CRM viejo:** se pausó; reactivado el 25-dic; pedido LRW-2026-0019-973C reenviado (verificado) y reintento cada 15 min (migración 49). Falta: que no se vuelva a pausar, aviso por correo, confirmar que fue la compra de prueba de Jennifer. Corte al CRM nuevo propuesto 11-ene-2027.
- **DIAN:** 9 facturas ($831.500) preparadas; espera el sí de Jennifer para emitirlas.
- **Abogada:** 31 piezas de personajes (ya con nombre propio, #1057), carpeta de textos legales, fotos de clientes → IA.
- **Plantilla de tienda para la hermana de Jennifer:** lista en `herramientas/plantilla-tienda/` (guía, SQL, Wompi opcional); es de ella, va a sus cuentas.
- **Sistema de contenido (reels):** texto de arranque etapa 1 en `herramientas/sistema-contenido/ARRANQUE.md`, para una carpeta en el computador de Jennifer con Claude Code.
- **Chats renovados el 25/26-dic (Sonnet):** ERP Contabilidad 2 `session_01H2X8gXPmm5QyFs1ehZS2tw`, Base de datos y pagos 2 `session_01H2X8gXkDpUrDf3GCR4wdEV`, ERP · Facturación DIAN 2 `session_01H2X8gbgqn8rM8RJQtY58BU`, ERP Menú/Interfaz 2 `session_01H2X8gZAV6wzwCR1cAxX47F` (fusionar sus notas, PR 413 del ERP, desde el 27-dic), Tienda y Mercería 2 `session_01H2X8gaunshur7pRgkJtXEs`. Las reglas para gastar menos no están aún en los repos ERP/CRM/SO: cada chat nuevo de esas áreas debe copiarlas.
- **Pendientes de Jennifer:** sí a las 9 facturas; visto bueno de la granja tejida; Ana Marcela (ferias); abogada; permiso de Manuela; 3 pedidos sin cliente en el CRM; guía a su hermana.
