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
6. Con Jennifer: palabras sencillas, una pregunta de sí o no a la vez, niveles 🟢🟡🔴 de `CLAUDE.md`. Cada respuesta termina con «Siguiente tarea sugerida» y «Esfuerzo».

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

**Sesión actual del orquestador general:** `session_01H2X8gXuqWXjZzVn7wNCcPe` (abierto el 28-nov-2026; se renueva el lun 30-nov o si la conversación se alarga; los otros chats le escriben con `send_message` a este identificador). El anterior era `session_01H2X8gXS7uC83GnxwoHrZoj`, para archivar.

## En qué vamos (actualizado el 3-dic-2026; máx. 15 líneas)
- **Fechas:** tienda abre **sáb 26-dic** 2:00–6:00 p. m.; horario normal **lun 28-dic** (web, Rosina y `activar-apertura.yml` ya cambiados; falta Perfil de Google Maps, Jennifer). Base del ERP congelada sáb 9 a. m.–7 p. m. y **25–26-dic**. Ensayo de caja con Manuela hasta el 23-dic (texto entregado a ERP Ventas).
- **Fondo Emprender (lo más urgente):** avances completos hasta el **lun 7-dic** (meses 1 y 2: arriendo, muebles sin vitrinas, maquinaria, materia prima, permisos); corte de pagos **11-dic**; adecuaciones, vitrinas, web y nómina van en la **solicitud de cambio del plan** (PROC-E-001; nómina mes vencido, actividades por cargo). Pantalla «✅ Lista de chequeo de avances» **publicada** en el módulo Fondo Emprender (ERP PR #299; tablas fe_requisitos_avance y fe_avance_checklist; el canon de arriendo se pide con documento soporte DIAN). Plan operativo del ERP ya igual al oficial. Calendario corregido según el Instructivo 2024 (bimestral a la interventora; contable día 15; actas tras cada visita). Repositorio contable en el Drive de Jennifer (falta compartirlo con la interventora y subir noviembre). Bancolombia = cuenta exclusiva, con $0,94 por aclarar.
- **Pagos:** Nequi/Bre-B desde el **1-dic** (cuenta 111010; hasta el 30-nov todo como efectivo); Wompi paga a Nequi; textos de la web publicados (PR #854).
- **Personal (ERP Chat 9):** contratación publicada; reglas laborales 2026 aplicadas como instrucción; exoneración art. 114-1 confirmada por Oscar pero **apagada hasta firmar los contratos** de Jennifer y Manuela; licencias, dotación, autorizaciones y parámetros con vigencia publicados (falta que Jennifer los revise). Tipos de documento nuevos: falta el cambio del Worker (Sara) y el «¿Lo pongo?». Reunión del pago de Sara: 3-dic.
- **LAROVA:** calendario iCal por persona publicado (falta prueba real con Google y entregas del CRM); guías de usuario plegables publicadas. Rosina de LAROVA al día al 2-dic (manuales por cargo con «Novedades de diciembre», 15 fichas del Fondo, reglas laborales, plan de cuentas).
- **SO:** permisos por proceso con vencimiento publicados; resumen diario del Dashboard aplicado (todas las entradas como efectivo; separar Nequi después de la apertura); arreglo del botón «atrás» encargado; PDF/QR y Excel de documentos sin publicar (decisión del QR público).
- **Contabilidad (3-dic):** nueva contadora **Ana Marcela Rodríguez** (Oscar ya no lleva la contabilidad). Sara está en **régimen ORDINARIO, no SIMPLE** (revisar textos y fichas de Rosina que hablen del SIMPLE). Fondo Emprender pide informes contables y tributarios de todo 2026: importador de compras y gastos históricos 2025–nov-2026 publicado (Contabilidad → Panel del contador → «Carga histórica», ERP PR 328); faltan el de ventas históricas, el periodo «histórico 2025» y las carpetas del Drive.
- **Agenda:** cuentas saralmunoz1301@ y jennifer7610@ con membresía hasta 2099 (pruebas).
- **Pendientes de Jennifer:** documentos de los avances del 7-dic; firmar contratos y subirlos; compartir el repositorio contable; Perfil de Google Maps; plan de la inauguración (ofrecido, sin hacer).
- **Orquestador:** se renovó el 3-dic; el nuevo anota su sesión arriba y archiva `session_01H2X8gXuqWXjZzVn7wNCcPe`.
