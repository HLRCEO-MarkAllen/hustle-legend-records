#!/usr/bin/env bash
# Disposable, network-isolated PostgreSQL. No connection parameters accepted.
set -eu
container=$(docker run --rm -d --network none -e POSTGRES_HOST_AUTH_METHOD=trust postgres:17-alpine)
trap 'docker stop "$container" >/dev/null' EXIT
until docker exec "$container" pg_isready -h 127.0.0.1 -U postgres >/dev/null; do sleep 1; done
docker exec -i "$container" psql -q -v ON_ERROR_STOP=1 -U postgres <<'SQL'
create role anon;
create role authenticated;
create role service_role;
create schema auth;
create table auth.users(id uuid primary key,email text);
create function auth.uid() returns uuid language sql as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
create function auth.role() returns text language sql as $$select current_user::text$$;
grant usage on schema auth to authenticated,anon;
SQL
cat staging/{schema,guard,seed,check}.sql | docker exec -i "$container" psql -q -v ON_ERROR_STOP=1 -U postgres
# Only this disposable container can simulate an unpaused operator.
docker exec -i "$container" psql -q -v ON_ERROR_STOP=1 -U postgres <<'SQL'
BEGIN;
ALTER TABLE public.legion_runtime_control DROP CONSTRAINT staging_always_paused;
UPDATE public.legion_runtime_control SET outbound_paused=false;
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claim.sub='00000000-0000-4000-8000-000000000001';
UPDATE public.legion_social_queue SET state='approved' WHERE platform='facebook';
RESET ROLE;
DO $$ BEGIN
 UPDATE public.legion_social_queue SET state='claimed' WHERE state='approved';
 IF NOT FOUND THEN RAISE EXCEPTION 'Claim failed'; END IF;
 UPDATE public.legion_social_queue SET state='claimed' WHERE state='approved';
 IF FOUND THEN RAISE EXCEPTION 'Duplicate claim'; END IF;
 BEGIN
 UPDATE public.legion_social_queue SET state='scheduled' WHERE state='claimed';
 RAISE EXCEPTION 'Missing receipt accepted';
 EXCEPTION WHEN raise_exception THEN IF SQLERRM NOT LIKE '%receipt required%' THEN RAISE; END IF; END;
 UPDATE public.legion_social_queue SET state='scheduled',receipt='synthetic' WHERE state='claimed';
 IF NOT FOUND THEN RAISE EXCEPTION 'Receipt failed'; END IF;
END $$;
ROLLBACK;
SQL
echo 'LEGION database checks passed'
