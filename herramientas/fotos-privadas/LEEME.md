# Fotos de clientes en privado (29-dic-2026)

**Creado en Supabase con el sí de Jennifer (29-dic), APAGADO y sin conectar.** `recibir-foto` rechaza todo hasta poner el secreto `FOTOS_ENCENDIDO=si`; `borrar-fotos` no está programada. Las dos piden JWT (sirve la llave `anon`).

Probado allí con tres fotos inventadas: autorizaciones, foto con menor sin IA, datos ocultos quitados, la caja y los visitantes no ven nada, el enlace público no abre, ensayo y borrado real. Quedan 3 registros de prueba sin foto (`AM-23CU34UF`, `AM-Z4UWQ4KQ`, `AM-8QKMYT62`), sus 10 constancias y las filas de `fotos_cliente_uso`: Supabase pide confirmación para borrarlos.

- `esquema.sql`: almacenamiento privado, registro de fotos, autorizaciones, plazos y permisos.
- `nucleo.js`: reglas de recibir y borrar. `recibir-foto.ts` y `borrar-fotos.ts`: funciones de Supabase que las usan.
- `bash probar.sh`: crea una base temporal en el equipo, prueba con fotos inventadas y fechas simuladas y la apaga (38 revisiones, bien el 29-dic).
- `muestra.html`: dibujo de las pantallas; no guarda nada. No existe todavía la pantalla de la administradora.

Plazos: 30 días completos desde la última conversación; 90 desde la entrega (en pareja, la última); se borra al día siguiente de cumplirse. Un pedido sin entregar o en reclamo no se borra solo. Pedido anulado = cotización.

Para encenderlo: sí de Jennifer; secreto `FOTOS_ENCENDIDO`; `borrar-fotos` diario con pg_cron, primero con `{"dry":true}`; cambiar `politicas.html` el mismo día; conectar la página cuando esté en la web (la página privada no puede guardar ahí); pantalla en el ERP para anotar conversación, pedido, reclamo y borrado. Personaliza sigue con su regla de 90 días desde la subida hasta decidir si se pasa aquí.
