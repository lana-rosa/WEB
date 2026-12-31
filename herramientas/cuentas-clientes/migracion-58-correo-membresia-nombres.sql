-- Migración 58 (31-dic-2026): el correo de la membresía usa los nombres de hoy de la agenda (textos aprobados por la abogada, 31-dic-2026).
-- Parte de la definición REAL de la base y solo cambia dos frases: así conserva todo lo demás (p. ej. «Régimen ordinario · No responsable de IVA»,
-- migración 50), los permisos y el search_path. Si alguna frase no está exactamente una vez, se detiene sin cambiar nada.
do $mig$
declare
  v_def text := pg_get_functiondef('public.fn_correo_membresia(uuid)'::regprocedure);
  v_viejo1 constant text := 'Materiales, Emprendimiento, Finanzas y Fechas y bienestar';
  v_nuevo1 constant text := 'Mis materiales, Negocio y Fechas';
  v_viejo2 constant text := 'Inicio, Mi tablero y Mis proyectos siguen gratis';
  v_nuevo2 constant text := 'Inicio (que incluye Mi tablero), Mis proyectos y Ventas y gastos siguen gratis';
begin
  if (length(v_def) - length(replace(v_def, v_viejo1, ''))) <> length(v_viejo1)
     or (length(v_def) - length(replace(v_def, v_viejo2, ''))) <> length(v_viejo2) then
    raise exception 'fn_correo_membresia no tiene las frases esperadas una sola vez; no se cambió nada';
  end if;
  execute replace(replace(v_def, v_viejo1, v_nuevo1), v_viejo2, v_nuevo2);
end $mig$;
