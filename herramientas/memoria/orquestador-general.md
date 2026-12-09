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

**Sesión actual del orquestador general:** `session_01H2X8gXmpZecW3BLyjcLFwJ` (abierta el 8-dic); la anterior, `session_01H2X8gay8Hm31YEDGv1rv3C`, se archiva (renovada el 8-dic por el cambio de cuenta de Google) (renovado el lun 7-dic-2026; se renueva cada lunes o cuando la conversación se resume). El anterior era `session_01H2X8gXuqWXjZzVn7wNCcPe`, para archivar.

## En qué vamos (actualizado el 7-dic-2026; máx. 15 líneas)
- **Fechas:** tienda abre **sáb 26-dic** 2:00–6:00 p. m.; horario normal **lun 28-dic** (web, Rosina y `activar-apertura.yml` cambiados; falta Perfil de Google Maps, Jennifer). Base del ERP congelada sáb 9 a. m.–7 p. m. y **25–26-dic**.
- **Fondo Emprender:** avances del **lun 7-dic** subidos (Jennifer confirmó el 7-dic), MENOS los informes de producción y ventas: el Fondo aún no envía el formato (lo dice la interventora); el chat ERP Producción espera ese formato; corte de pagos **11-dic**; cambios del plan por PROC-E-001. Lista de chequeo de avances publicada. Cuenta de cobro de arriendo entregada a Jennifer (Word). Primer informe a la interventora: ene-2027 (bimestral).
- **Fondo, acta de visita 1 (revisada 8-dic):** fechas del acta (24-sep) ya corridas al acta de inicio del 6-nov en el calendario del ERP (mes 1 = 6-nov a 5-dic; 1.er bimestral nov–dic se entrega lun 4-ene-2027; contable a más tardar el 15 de cada mes; producción y ventas los 5 primeros días, esperan formato). Falta en el ERP: documento de políticas de medición contable (Ana Marcela). Drive: el ERP solo guarda enlaces al Drive (Panel del contador → Adjuntar soporte). Carpeta «FONDO EMPRENDER» del Drive de lanarosacrochet@gmail.com ordenada por actividades (01, 90, 91, 93, 96, 97, 98, 99, Nómina, Producción y Ventas totales) y las carpetas por actividad las creó Jennifer en la cuenta de Lana Rosa. Las 13 carpetas de los meses que creó el orquestador (cuenta personal) se mandaron a la papelera el 8-dic a pedido de Jennifer; ella las crea en la cuenta de Lana Rosa y se ponen en LAROVA → «Carpetas en Drive» (aviso a Compras SENA). Jennifer cambia Drive, Gmail y Calendar de Claude a la cuenta de Lana Rosa (8-dic). HECHO 8-dic: las 13 carpetas de meses están creadas en «98 Contabilidad» (dueña lanarosacrochet@gmail.com, sin repetidas; Drive de Claude ya conectado a la cuenta de Lana Rosa) y los enlaces se le mandaron a ERP Compras SENA para fe_carpetas_drive (falta su respuesta de una línea). Enlazadas a LAROVA el 8-dic (sw v148, tabla fe_carpetas_drive, botones en Lista de chequeo y Panel del contador, pantalla «Carpetas en Drive»). Falta compartir con Ana Marcela (pedir su correo). **Regla de Jennifer (8-dic): a la contadora se le comparte SOLO la carpeta «FONDO EMPRENDER» (`1-ePhQ4yEpnsqQMbZfO0-0Yfc3OEAT6ed`), nada más del Drive de Lana Rosa; con Sara sí se puede compartir todo.** Probado 8-dic: los enlaces del ERP abren las carpetas de la cuenta de Lana Rosa (si se ve uno viejo, cerrar y abrir LAROVA). Riesgo: el repo ERP es público y tiene PDFs del Fondo con datos personales. **Cuenta Bancolombia de ahorros (inembargable; certificado del 18-nov entregado por Jennifer el 8-dic, no guardarlo en repos públicos): SOLO recibe los desembolsos del Fondo y paga lo de esos desembolsos (confirmado por Jennifer 8-dic).** La 28XX es la cuenta contable del pasivo, la escoge Ana Marcela. **Aportes/retiros (Jennifer, 8-dic): todo a los auxiliares 3130.01–.04: 3130 padre $13.423.940 (arriendo may–sep $9M + inventario $4.423.940) → 313001; 3805 por tejer $1.565.034 (siguen siendo retiros) → 313003 (confirmado por Jennifer 8-dic); no se mueve sin el visto bueno de Ana Marcela.** **Declaraciones (Jennifer, 8-dic): renta y exógena solo si pasa los topes de persona natural con establecimiento; anticipo solo con renta; sin retención; ICA de Villamaría anual.** **Libros (Jennifer, 8-dic): los mismos de una microempresa** (diario, mayor y balances, inventarios y balances); pedido a ERP Contabilidad revisar si el ERP los saca completos y en PDF cerrado por mes (espera su línea). Ambas cosas pasadas a ERP Contabilidad. **Exoneración 114-1 (Jennifer, 8-dic): aplica con 2 o más empleados; la planilla de nómina la firma Sara.** Pasado a ERP Personal; el interruptor se enciende cuando se firmen los contratos de Jennifer y Manuela. **Bancos (Jennifer, 8-dic): se mantiene Nequi = operación, Bancolombia = solo Fondo; lo cobrado por Nequi hasta el 30-nov queda en Caja como efectivo; conciliaciones bancarias desde diciembre.** Pasado a ERP Contabilidad. **Wompi/Nequi (criterio de Jennifer, 8-dic, que valide Ana Marcela):** IVA de la comisión a gasto (no descontable); retenciones como anticipo a favor; GMF 100 % gasto y 50 % deducible; usar la liquidación real; 5 soportes al mes en Drive. ERP Contabilidad revisó: IVA a gasto 5305 bien; retenciones quedan «por revisar» y se pasan a 1355 a mano; la venta usa un porcentaje fijo y luego se ajusta (Jennifer decide en ese chat). **Horas (Jennifer, 8-dic): 42 h, divisor 210 y recargos ya coinciden con el ERP; nuevo: máximo 2 extras al día y 12 a la semana, y jornada flexible de hasta 9 h al día → pasado a ERP Personal.** **Renta (Jennifer, 8-dic): UVT 2026 $52.374; tabla del art. 241; provisión = impuesto anual proyectado − retenciones, dividido en 12, no un porcentaje de las ventas → pasado a ERP Contabilidad.** **Contingencia DIAN (Jennifer, 8-dic): 48 h para transmitir a la DIAN contadas desde que vuelve el sistema, no desde la venta; el ERP hoy cuenta desde la venta → ajuste pasado a Facturación DIAN.** **Inventario Mercería (Jennifer, 8-dic): uno solo para la web y la tienda física; ventas de los dos lados descuentan; entradas visibles en el ERP y la web → prueba del recorrido encargada a Tienda y Mercería (espera su línea).** Interventora: sin respuesta sobre el formato de producción y ventas. **Materia prima del Fondo (Jennifer, 8-dic): sí cubre la mercancía de la Mercería; en el informe del Fondo, el inventario va en 3 grupos: disponible (Mercería), materia prima en proceso (Taller) y producto terminado → pasado a Compras SENA y Contabilidad.** **Legalización (interventora vía Jennifer, 8-dic): pagar al proveedor y subir la factura a la plataforma del Fondo a más tardar el día siguiente de recibir el desembolso → fecha límite, alertas y lista de «listo para pagar» encargadas a Compras SENA.** **Salarios (interventora vía Jennifer, 8-dic): el Fondo desembolsa solo lo del plan operativo para salarios; Sara lo reparte y la diferencia la paga Lana Rosa → pasado a Compras SENA.** **Plan (Jennifer, 8-dic): no se vuelve a firmar; todo quedó con fecha del 6-nov.** Siguen para la interventora: (1) el formato de informes de producción y ventas; (2) Jennifer pregunta si el «formato para solicitar el pago» es el mismo Anexo 2 (Excel de Solicitud y Legalización del desembolso) que ya está en el ERP; (3) las visitas siguen estimadas el 6-mar y el 6-jul-2027 según el acta 1. **Retracto (Jennifer, 8-dic): personalizados sin retracto una vez pagado el anticipo (art. 47 Ley 1480), con texto informativo y no de renuncia → casilla encargada a Web Chat 6 (foto antes de publicar); patrones en PDF siguen esperando a la abogada.** **Propiedad intelectual: certificados en Drive «Propiedad intelectual (marcas y diseños)» (fuera de FONDO EMPRENDER): marca 804997 vence el 21-ene-2036 (renovación desde el 21-jul-2035, gracia hasta el 21-jul-2036); diseño de Rosina 18790 vence el 29-jul-2035 y NO se renueva → avisos en LAROVA encargados al Chat SO.** **Jennifer, 8-dic: sí a quitar del saldo de caja la venta anulada POS-2026-00014 ($95.000) → ERP Ventas; factura electrónica por ahora con la solución gratuita de la DIAN mientras se habilita LAROVA como software propio → Facturación DIAN.** **Verificación en dos pasos (Jennifer, 8-dic): sí, solo la primera vez que se entra en el día → ERP Menú/Interfaz (TOTP gratis, no necesita Pro).** Abierto: ¿plan Pro de Supabase (contraseñas filtradas)? **Caída de la web (8-dic, ~5 p. m. a 9 p. m. hora de Colombia): error 526 de Cloudflare (no aceptaba el certificado del servidor de origen, GitHub Pages) en las 57 páginas; solo se habían guardado notas internas. Arreglo: Jennifer pasó Cloudflare SSL/TLS de «Full (strict)» (modo automático) a «Custom → Full»; verificado el 9-dic con «Revisar enlaces en producción» rerun: 0 errores. Arreglo de fondo hecho el 9-dic con Jennifer: los 5 registros (4 A + www) pasados a nube gris, GitHub emitió el certificado («DNS check successful», «Enforce HTTPS» marcado) y se devolvieron a nube naranja; SSL/TLS se deja en «Full» (no estricto, modo automático apagado) para que una renovación fallida de GitHub no tumbe la web; «Always Use HTTPS» encendido por Jennifer el 9-dic. **Abogada (9-dic): mensaje único con 15 preguntas entregado a Jennifer; borradores subidos como Google Docs al Drive de Lana Rosa → «Para la abogada (borradores 2026-12)» (paquete, fase 1, Academy y menores, proveedores, E30). Falta el mensaje del abogado laboralista.** Verificado: 0 errores en las 57 páginas.** Si «Revisar enlaces en producción» falla con 526, es esto. Certificado bancario subido a «99 Documentos legales».
- **Reunión con la interventora (8-dic):** contabilidad simplificada de persona natural con libro fiscal; cada mes conciliación SOLO de la cuenta del Fondo, certificación tributaria y estados financieros; firman Sara y la contadora; ICA de Villamaría probablemente anual (verificar); Sara independiente: salud, pensión y ARL; 4 empleos de mínimo 5 meses (tejedora principal Jennifer y auxiliar Manuela a término fijo de 1 año, autoempleo de Sara, contadora por prestación de servicios); arriendo: cuenta de cobro + documento soporte electrónico. Pasado a ERP Contabilidad y ERP Compras SENA. Avisado a Tienda y Mercería y a DIAN que la apertura es el 26-dic, no el 13-dic.
- **Cuentas de cobro (8-dic):** encargado a ERP Contabilidad: crearlas desde cero, varias líneas, valor en letras, forma de pago, consecutivo, firma, listado con búsqueda, anular sin borrar. **Respondido por Jennifer (8-dic):** Sara es facturadora electrónica; toda venta va con factura; Lana Rosa emitiría cuentas de cobro solo para reembolsos, multas o indemnizaciones, como trámite previo con la factura adjunta, u operaciones ocasionales. Lo principal es registrar las cuentas de cobro RECIBIDAS (arriendo, servicios) con su documento soporte. Alcance ajustado y pasado a ERP Contabilidad; falta la foto y el sí de Jennifer en ese chat.
- **Contabilidad:** contadora **Ana Marcela Rodríguez**; régimen ordinario, **no responsable de IVA**; informes de todo 2026 con plazo ampliado al **15-dic** (alertas cambiadas). 3130.01–.04 (aportes, retiros, autoempleo $1.750.905/mes, seguridad social) y pasivo 28XX del Fondo: en el chat Contabilidad (28XX espera el número de Ana Marcela). Falta cargar ventas históricas y compartir el Drive contable.
- **ERP Ventas:** cotizaciones (5 mejoras) en curso; **cierre de caja diario** listo, espera el «¿Lo pongo?» de Jennifer (solo total en efectivo, sin denominaciones; Nequi aparte; lista de ventas del día; la cajera lo envía firmado y Sara o Jennifer lo aprueban en el sistema). Recibo de anticipo sin la política de cambios: encargado.
- **Seguridad LAROVA:** contraseña segura, entrar con Google (ERP, /gestion/ y CRM; mismo cliente OAuth de la tienda, **no cambiar su secreto**), cierre a los 15 min de inactividad con excepciones (turno abierto, cronómetro), «🔒 Bloquear» y registro de actividad: publicados (sw v143). Sin hacer: desbloqueo con código de autorización (Worker, Sara) y la verificación en dos pasos (pregunta abierta a Jennifer).
- **SO:** que siempre pida escoger la cuenta de Google y que se actualice solo sin modo incógnito: encargado.
- **CRM:** chat «CRM Plan» en la etapa A (quitar crear pedidos del CRM, que el CRM sea para seguir clientes). Vista «Historial de solicitudes web» en Oportunidades del ERP (filtros por fecha, producto, cliente y estado; Excel; solo lectura): Jennifer dijo sí el 8-dic; encargada a ERP Ventas para después del ensayo de caja.
- **Personalizados:** la nota ya no pide autorización para publicar la foto (migración 48, publicada, #867).
- **Pagos:** Nequi/Bre-B desde el 1-dic, Wompi paga a Nequi; textos web publicados.
- **Compras SENA:** correcciones del calendario y reparto de nómina encargados; pedido a Texmundo (texto entregado a Jennifer).
- **Pendientes de Jennifer:** bloqueo de Windows en los computadores del local; preguntar a la interventora si el inventario de la Mercería cabe en materia prima; Perfil de Google Maps; firmar contratos. Ofrecidos sin respuesta: plan de la inauguración, preguntas para contadora y abogada, DIAN software propio (después de la apertura).
- **Renovación de chats largos:** hecha por Jennifer el 8-dic (ERP Personal, ERP Menú, SO Fase 0, ERP Contabilidad, ERP DIAN y Web Tienda renovados; Web Agenda plan y CRM Ingreso archivados).
- **Orquestador:** renovado el 7-dic; el nuevo anota su sesión arriba y Jennifer archiva `session_01H2X8gXuqWXjZzVn7wNCcPe`.
- **Abogado laboralista (9-dic):** mensaje único armado con 14 preguntas (se quitaron jornada/horas extra, ya respondida, y anticipo, que va a la abogada); fuente `lana-rosa/ERP docs/temas/preguntas-abogado-laboralista.md`. Jennifer lo envía; las respuestas van al chat ERP Personal.
- **Revisión jurídica recibida (9-dic):** 5 documentos en Drive «Para la abogada»; resumen y reparto en `herramientas/legal/RESPUESTAS-ABOGADA-2026-12-09.md`. Parecen hechos con un asistente de IA: falta firma de abogada real antes de publicar textos legales.
- **Mensaje a la abogada para firma (9-dic):** armado (política de datos «6.», casilla de personalizados ya encendida, términos Academy con la regla de inasistencia). Falta: que el chat 6 suba el documento «6.» y el pedido personalizado de prueba de Jennifer.
