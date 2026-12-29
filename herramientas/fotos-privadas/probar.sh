#!/usr/bin/env bash
# Crea una base vacía y temporal en este equipo, prueba todo y la apaga. No toca Supabase.
set -euo pipefail; cd "$(dirname "$0")"; B=$(ls -d /usr/lib/postgresql/*/bin | tail -1); D=$(mktemp -d); U=(); [ "$(id -u)" = 0 ] && { chown postgres "$D"; U=(runuser -u postgres --); }
export PGHOST="$D" PGUSER=postgres; trap '"${U[@]}" "$B/pg_ctl" -D "$D/d" -m immediate stop >/dev/null || true; rm -rf "$D"' EXIT
"${U[@]}" "$B/initdb" -D "$D/d" -U postgres -A trust >/dev/null; "${U[@]}" "$B/pg_ctl" -D "$D/d" -o "-k $D -c listen_addresses=''" -l "$D/log" -w start >/dev/null
createdb prueba; for f in base-de-prueba.sql esquema.sql; do psql -d prueba -v ON_ERROR_STOP=1 -qX -f $f; done; node probar.mjs prueba "$@"
