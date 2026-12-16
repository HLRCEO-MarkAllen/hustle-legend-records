# LEGION v15 staging handoff

The review branch is based on 7581638. The only approved production change was the SQL migration below. No app deployment, merge, PR, live post or external worker run. The existing HQ and LEGION HTML still target production. Do not use those pages for staging writes.

## Isolated Supabase project

Project legion-v15-staging (wfuxbxidjmfwrkmifwwo), us-east-2. Supabase quoted $0/month at creation. No provider credentials, workers or schedules were copied. The runtime row is paused and staging_always_paused prevents resume. The three auth rows have no login credentials. All data is synthetic.

- staging/public.snapshot.sql is a read-only catalog export of 66 public tables, one view, enums, constraints, indexes, policies, application grants, routines, triggers and selected private dependencies. Email literals are redacted. This is a reference, not a full pg_dump or a migration. Managed schemas, data, auth triggers, schedules, unrelated private routines, ownership and default privileges are excluded.
- staging/schema.sql is the 22-table LEGION subset for an empty staging project. It restricts anonymous access and removes administrative table privileges from client roles. staging/guard.sql adds checks for fresh proposals, protected audit fields, destination and active approver plus the mandatory staging pause. Both migrations have already run. staging/seed.sql was applied once. Do not reapply these scripts or run them on production.
- staging/check.sql runs in a transaction and rolls back. Use only the staging SQL editor on the seeded project. It switches JWT subject and database role. It does not establish real browser login sessions.
- Run bash tests/legion_local.sh from the repository root for a disposable offline PostgreSQL 17 test (Docker pulls the image first). Only this local container simulates claims and receipts with the staging pause constraint removed inside a rolled-back transaction.
- Run python tests/test_legion.py with Playwright and system Chromium for mocked browser checks. All network traffic is intercepted.

## Verified

Hosted staging and local SQL checks passed for staff mission creation, six assignments, draft resume, second staff isolation, owner review, memory approval, dispatch, duplicate rejection, short lead rejection, owner approval, paused claim rejection, immutable content and audit protection. After rollback the hosted project retained 1,005 recordings, zero missions, zero dispatches, zero social decisions and a paused runtime. Local-only claim, duplicate and receipt tests passed. Mocked owner, producer and guest browser checks passed, including finding the final recording across three pages. The vault now loads ordered batches of 500 with count and duplicate checks. It still holds all lyrics in browser memory. Move search and detail retrieval server-side if volume grows.

## Production social queue migration applied 2026-12-16 UTC

Applied the complete sql/legion_social_queue_guards.sql from 1af2aa7 once to frkzkgmmcfexudikcdef. Supabase reported success without forwarding NOTICE text. No matching notices appeared in the available PostgreSQL logs. Preflight found zero blank open destinations and no approved rows. The first-run DROP TRIGGER IF EXISTS can emit a benign missing-trigger notice because legion_social_check was absent beforehand.

Read-only verification returned legion_social_check, legion_social_guard and legion_social_pause in that order. Counts remained two proposed and one rejected. No posts were changed or tested in production. No rollback was needed.

sql/legion_social_queue_guards.sql brings the staging-only queue checks to production, without the staging pause constraint. The production schema export showed these were missing there:

- Inserts from any role, the service role included, must be fresh proposals with a destination.
- approved_by, approved_at, claimed_at, id and created_at cannot be written directly. A receipt can only be written while a post leaves "claimed".
- A claim fails if the approver is no longer an active owner.
- Approval and claim need a destination. Rejection does not, so legacy blank rows can still be cleared.

The trigger is named legion_social_check so it runs before legion_social_guard stamps the approval fields. The migration reports stuck rows as notices before it changes anything, and it can be re-run.

To test it, load staging/schema.sql and staging/seed.sql without staging/guard.sql into a disposable PostgreSQL. Create the anon, authenticated and service_role roles and the auth stubs from tests/legion_local.sh first. Then run psql -f tests/legion_social_guards.sql from the tests folder. It passed on PostgreSQL 16. Without the migration it fails at its first check. staging/check.sql and the claim simulation in tests/legion_local.sh also pass with this migration in place of guard.sql.

Future operators must insert only plain proposals and change only state, with a receipt when leaving claimed. All eight scheduled jobs were reviewed and none writes the social queue.

## Drafting worker staging test

**HTTPS follow-up, 2026-12-16 UTC.** Worker main a74672c. Step 1 passed all 29 local tests including 11 gateway tests with zero skips on PostgreSQL 17 and Deno 2.9.9. On a cold cache nine tests mistook Deno download progress for a readiness failure. Run `deno cache tests/serve_gateway.ts` first. No code changed. Step 2 generated and verified the token and SHA-256 locally in the ignored .env.

Step 3 blocked. Staging secrets list exited 1 with “This needs a Supabase account.” The CLI has no authenticated session or management token and the connector cannot set function secrets. Neither secret was uploaded. Resume at step 3 with authenticated staging secret management for wfuxbxidjmfwrkmifwwo. Steps 4–12 were not attempted. No gateway version or hosted draft was produced.

**Pooler follow-up, 2026-12-16 UTC.** Pulled legion-worker main at 9683703. The README command now discovers and passes all 18 tests against disposable PostgreSQL 17. The staging postgres password was unavailable, so steps 1–3 (postgres baseline, drafter comparison and matching Supavisor logs) were skipped as directed. In step 4, nc returned `Connection refused` (exit 1) for both TCP 5432 and 6543 on all three addresses of the configured host aws-0-us-east-2.pooler.supabase.com. This occurred before authentication. The cause and login validity remain undetermined. Stopped without changing role membership or resuming hosted worker steps 7–11. Confirm the Session pooler hostname in staging and retry from the owner's computer with the existing jobs.

2026-12-16 UTC · legion-worker 4ba5a50 · staging wfuxbxidjmfwrkmifwwo only. All 18 tests passed with explicit discovery against disposable PostgreSQL 17. Default discovery ran zero. Role SQL and password setup succeeded. Grants and approved-only policies were verified from catalog metadata. SQL editor role switching failed with 42501. Session pooler connections closed before authentication on port 5432. Hosted dry run, save, repeat and target refusal remain unverified. NOLOGIN was confirmed and LOGIN restored, but the connection failure was identical in both modes. Both synthetic jobs remain unchanged with null drafts, approved fd4828e0-b969-41d4-aaf4-5264f3391c01 and proposed fd4828e0-b969-41d4-aaf4-5264f3391c02.

A separate disposable local staging replica with Ollama llama3.2:3b passed dry run, approved-only save, repeat, target refusal and NOLOGIN recovery. The saved memo reported the correct 60-stream increase but omitted 25% growth and wrongly claimed listener counts were needed for saves per stream (5% then 4%). Require human review. No worker code or hosted social records changed.

## Still open for Claude

1. Verify the Session pooler hostname in staging and rerun from a host with PostgreSQL access on port 5432. Keep the worker drafting-only and credentials local.
2. Prepare a staging-only frontend using the staging URL and publishable key for both HQ and LEGION. Create temporary sign-in accounts through an approved secure channel. Test HQ session sharing, account switching during pending requests, inactive staff and direct links. Database role checks do not cover Auth or PostgREST. The subset covers LEGION, not every HQ module.
3. Test concurrent operator claims and receipt reconciliation in an isolated provider simulator. Keep hosted staging locked. Do not promote the staging-only pause constraint to production.
4. Remove or replace the rejected Supabase token in the hustle-legend-records Codex environment settings. The connected Supabase integration worked independently. No token was required in the repository.
5. Require explicit approval before a paid project, PR or merge. Nothing should be deployed under this task.
