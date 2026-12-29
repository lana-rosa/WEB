-- Imitación mínima de Supabase para probar esquema.sql en una base vacía. Nunca en la base real.
create role anon; create role authenticated; create role service_role bypassrls;
create schema auth; create schema storage; grant usage on schema public, auth, storage to anon, authenticated, service_role;
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('prueba.uid', true), '')::uuid $$;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (bucket_id text, name text); alter table storage.objects enable row level security; grant all on storage.objects to anon, authenticated, service_role;
create type public.rol_usuario as enum ('administrador','cajero','taller','contador');
create table public.usuarios_roles (user_id uuid, rol public.rol_usuario, activo boolean);
create function public.fn_rol_actual() returns public.rol_usuario language sql stable security definer as $$ select rol from public.usuarios_roles where user_id = auth.uid() and activo limit 1 $$;
create table public.ordenes_produccion (id uuid primary key, estado text, fecha_entrega timestamptz);
insert into public.usuarios_roles values ('00000000-0000-0000-0000-000000000001','administrador',true), ('00000000-0000-0000-0000-000000000002','cajero',true);
