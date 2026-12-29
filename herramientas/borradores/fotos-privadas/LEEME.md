# Fotos de clientes en privado (borrador, 29-dic-2026)

**Nada de esto está aplicado ni desplegado.** Jennifer dijo sí a guardar la foto en privado en vez de recibirla por WhatsApp. Falta su sí para tocar la base de datos.

- `esquema.sql`: almacenamiento privado, registro de fotos, autorizaciones, plazos y permisos.
- `nucleo.js`: reglas de recibir y borrar. `recibir-foto.ts` y `borrar-fotos.ts`: funciones de Supabase que las usan (sin probar en Supabase).
- `bash probar.sh`: crea una base temporal en el equipo, prueba con fotos inventadas y fechas simuladas y la apaga (38 revisiones, bien el 29-dic).
- `muestra.html`: dibujo de las pantallas; no guarda nada. No existe todavía la pantalla de la administradora.

Plazos: 30 días completos desde la última conversación; 90 desde la entrega (en pareja, la última); se borra al día siguiente de cumplirse. Un pedido sin entregar o en reclamo no se borra solo. Pedido anulado = cotización.

Para encenderlo: sí de Jennifer; aplicar `esquema.sql` como migración y correr el asesor de seguridad; secreto `FOTOS_SAL`; desplegar las dos funciones sin JWT; `borrar-fotos` diario, primero con `{"dry":true}`; cambiar `politicas.html` el mismo día; conectar la página cuando esté en la web (la página privada no puede guardar ahí); pantalla en el ERP para anotar conversación, pedido, reclamo y borrado. Personaliza sigue con su regla de 90 días desde la subida hasta decidir si se pasa aquí.
