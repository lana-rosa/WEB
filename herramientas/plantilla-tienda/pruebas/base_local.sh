#!/bin/bash
# Levanta en este computador una base como la de Supabase (ingreso, datos y fotos), con datos inventados. Necesita Docker. No toca ninguna base real.
#   bash pruebas/base_local.sh        la crea de cero      bash pruebas/base_local.sh fin    la borra
set -eo pipefail
AQUI="$(cd "$(dirname "$0")/.." && pwd)"; R=tienda-prueba
export CLAVE_JWT=clave-inventada-solo-para-pruebas-0123456789
docker rm -f $R-db $R-auth $R-rest $R-fotos >/dev/null 2>&1 || true; docker network rm $R >/dev/null 2>&1 || true
[ "$1" = fin ] && exit
firma() { node -e 'const c=require("crypto"),b=x=>Buffer.from(JSON.stringify(x)).toString("base64url"),t=b({alg:"HS256",typ:"JWT"})+"."+b({role:process.argv[1],iss:"supabase",exp:4102444800});console.log(t+"."+c.createHmac("sha256",process.env.CLAVE_JWT).update(t).digest("base64url"))' "$1"; }
docker network create $R >/dev/null
docker run -d --name $R-db --network $R -e POSTGRES_PASSWORD=prueba -e JWT_SECRET=$CLAVE_JWT supabase/postgres:17.6.1.054 >/dev/null
sql() { docker exec -i -e PGPASSWORD=prueba $R-db psql -h 127.0.0.1 -v ON_ERROR_STOP=1 -qAt -U "$1" postgres; }
for i in $(seq 60); do echo 'select 1' | sql supabase_admin >/dev/null 2>&1 && break; sleep 1; done
sql supabase_admin <<'Q'
alter role authenticator password 'prueba'; alter role supabase_auth_admin password 'prueba'; alter role supabase_storage_admin password 'prueba';
Q
docker run -d --name $R-auth --network $R -p 127.0.0.1:5701:9999 -e GOTRUE_API_HOST=0.0.0.0 -e GOTRUE_API_PORT=9999 -e API_EXTERNAL_URL=http://localhost:5701 \
  -e GOTRUE_DB_DRIVER=postgres -e GOTRUE_DB_DATABASE_URL=postgres://supabase_auth_admin:prueba@$R-db:5432/postgres -e GOTRUE_SITE_URL=http://localhost \
  -e GOTRUE_JWT_SECRET=$CLAVE_JWT -e GOTRUE_JWT_EXP=3600 -e GOTRUE_JWT_AUD=authenticated -e GOTRUE_JWT_DEFAULT_GROUP_NAME=authenticated -e GOTRUE_JWT_ADMIN_ROLES=service_role \
  -e GOTRUE_DISABLE_SIGNUP=true -e GOTRUE_EXTERNAL_EMAIL_ENABLED=true -e GOTRUE_MAILER_AUTOCONFIRM=true -e GOTRUE_MFA_TOTP_ENROLL_ENABLED=true -e GOTRUE_MFA_TOTP_VERIFY_ENABLED=true \
  -e GOTRUE_RATE_LIMIT_VERIFY=1000 supabase/gotrue:v2.180.0 >/dev/null
docker run -d --name $R-rest --network $R -p 127.0.0.1:5702:3000 -e PGRST_DB_URI=postgres://authenticator:prueba@$R-db:5432/postgres \
  -e PGRST_DB_SCHEMAS=public -e PGRST_DB_ANON_ROLE=anon -e PGRST_JWT_SECRET=$CLAVE_JWT postgrest/postgrest:v13.0.5 >/dev/null
docker run -d --name $R-fotos --network $R -p 127.0.0.1:5703:5000 -e ANON_KEY=$(firma anon) -e SERVICE_KEY=$(firma service_role) -e AUTH_JWT_SECRET=$CLAVE_JWT \
  -e DATABASE_URL=postgres://supabase_storage_admin:prueba@$R-db:5432/postgres -e FILE_SIZE_LIMIT=52428800 -e STORAGE_BACKEND=file -e FILE_STORAGE_BACKEND_PATH=/tmp/fotos \
  -e TENANT_ID=stub -e REGION=local -e GLOBAL_S3_BUCKET=stub -e ENABLE_IMAGE_TRANSFORMATION=false supabase/storage-api:v1.29.0 >/dev/null
for i in $(seq 60); do curl -sf localhost:5701/health >/dev/null && curl -sf localhost:5703/status >/dev/null && break; sleep 1; done
for i in $(seq 30); do [ "$(echo "select to_regclass('auth.mfa_factors') is not null and to_regclass('storage.objects') is not null" | sql supabase_admin)" = t ] && break; sleep 1; done
for f in ${ARCHIVOS:-01-tienda 02-productos-de-ejemplo 03-pagos 04-aviso-correo 05-panel}; do sql postgres < "$AQUI/base-de-datos/$f.sql"; done
echo "notify pgrst, 'reload schema'" | sql postgres
echo "Base local lista"
