-- OPCIONAL: tres productos inventados para ver la tienda con algo adentro.
-- Para borrarlos después:  delete from public.productos where slug like 'ejemplo-%';
insert into public.productos (nombre, slug, categoria, descripcion, precio, existencias, peso_g, ingredientes, modo_uso, orden, publicado) values
('Jabón de ejemplo 1', 'ejemplo-1', 'Jabones', 'Texto de ejemplo: cuenta cómo huele y cómo se siente.', 10000, 5, 100, 'Lista de ingredientes de ejemplo', 'Texto de ejemplo', 1, true),
('Jabón de ejemplo 2', 'ejemplo-2', 'Jabones', 'Texto de ejemplo.', 12000, 0, 100, null, null, 2, true),
('Kit de ejemplo', 'ejemplo-3', 'Kits', 'Texto de ejemplo.', 30000, 20, null, null, null, 3, true);
