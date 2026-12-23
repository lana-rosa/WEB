#!/bin/bash
# Prueba 01-tienda.sql, 03-pagos.sql y 04-aviso-correo.sql en una base temporal de este computador. Necesita PostgreSQL instalado. No toca ninguna base real.
set -eo pipefail
AQUI="$(cd "$(dirname "$0")/.." && pwd)"; BIN=$(ls -d /usr/lib/postgresql/*/bin | tail -1); D=$(mktemp -d); PUERTO=${PUERTO:-5599}
como() { if [ "$(id -u)" = 0 ]; then su postgres -s /bin/bash -c "$1"; else bash -c "$1"; fi; }
[ "$(id -u)" = 0 ] && chown postgres "$D"
trap 'como "$BIN/pg_ctl -D $D/b -m immediate stop" >/dev/null 2>&1; rm -rf "$D"' EXIT
como "$BIN/initdb -D $D/b -U postgres -A trust" >/dev/null
como "$BIN/pg_ctl -D $D/b -w -o '-p $PUERTO -k $D -c listen_addresses=' -l $D/l start" >/dev/null
P="$BIN/psql -h $D -p $PUERTO -U postgres -v ON_ERROR_STOP=1 -qAt"
como "$P" <<'S'
create role anon; create role authenticated; create role service_role bypassrls;
grant usage on schema public to anon, authenticated, service_role;
create schema storage; create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
S
como "$P" < "$AQUI/base-de-datos/01-tienda.sql"
como "$P" < "$AQUI/base-de-datos/03-pagos.sql"
como "$P" < "$AQUI/base-de-datos/04-aviso-correo.sql"
como "$P" < "$AQUI/base-de-datos/04-aviso-correo.sql" 2>/dev/null  # se puede correr dos veces
como "$P" 2>&1 < "$AQUI/pruebas/pagos.sql" | grep -v '^$' | sed 's/^.*NOTICE: *//'
