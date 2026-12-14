# Textos para pegar en otros chats (política 6.2, 14-dic-2026, chat 6)
Nada de esto se publica hasta que la abogada apruebe por escrito la política 6.2 (🔴). Los chats pueden **preparar** el código y las pruebas, sin publicar.

## Chat 2 · Agenda diseño y Plus
Aviso de la Agenda antes de guardar alergias y datos de salud de una clienta (`js/agenda/clientas-perfil.js`). Hoy no se muestra. Debe salir antes de guardar el primer dato de salud, en los tres idiomas (fila en `herramientas/agenda-idiomas/datos_*.py` y `generar.py`), y el texto exacto sale del punto 16 de `herramientas/legal/BORRADORES-FASE-1.md`. Prepara, prueba a 390 y 1280 px y no publiques hasta que Jennifer confirme la aprobación de la abogada. Avisa al chat 3 para `GUIA_AGENDA`.

## Chat 1 · Agenda datos y Google
1. Al eliminar una clienta se borran también sus medidas, alergias y notas (verificar con prueba, pasando por `lrDibStore`).
2. Registro de solicitudes de supresión para volver a aplicarlas si se restaura una copia, y ciclo real de las copias en GitHub (la 6.2 ya no promete 90 días; dime cuál es el real).
3. Prueba real de la desconexión de Google que revoca y borra (E30), con captura.

## Chat 7 · Universo de Rosina y Academy
Autorización verificable del representante legal para fotos de menores: no existe. La política dice que se exigirá antes de habilitar ese uso. Mientras no exista, no habilitar fotos de menores en ningún lado. Proponer cómo se verifica (sin pedir más datos de los necesarios) y llevarlo a la abogada con el chat 6. También: el saludo de Rosina guarda algo en el aparato sin esperar el consentimiento; condicionarlo a `lrConsent` (la parte de `lrCasa` la hace el chat 6).

## Chat 6 (mío)
Condicionar `lrCasa` en `js/casa-menu.js` al consentimiento de cookies funcionales (hoy se guarda sin esperar). Es 🟡: muestro fotos antes de publicar.
