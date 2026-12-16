# LEGION v15 staging handoff

The review branch is based on 7581638. No deployment, merge, PR, production write, live post or external worker run. The existing HQ and LEGION HTML still target production. Do not use those pages for staging writes.

## Isolated Supabase project

Project legion-v15-staging (wfuxbxidjmfwrkmifwwo), us-east-2. Supabase quoted $0/month at creation. No provider credentials, workers or schedules were copied. The runtime row is paused and staging_always_paused prevents resume. The three auth rows have no login credentials. All data is synthetic.

- staging/public.snapshot.sql is a read-only catalog export of 66 public tables, one view, enums, constraints, indexes, policies, application grants, routines, triggers and selected private dependencies. Email literals are redacted. This is a reference, not a full pg_dump or a migration. Managed schemas, data, auth triggers, schedules, unrelated private routines, ownership and default privileges are excluded.
- staging/schema.sql is the 22-table LEGION subset for an empty staging project. It restricts anonymous access and removes administrative table privileges from client roles. staging/guard.sql adds checks for fresh proposals, protected audit fields, destination and active approver plus the mandatory staging pause. Both migrations have already run. staging/seed.sql was applied once. Do not reapply these scripts or run them on production.
- staging/check.sql runs in a transaction and rolls back. Use only the staging SQL editor on the seeded project. It switches JWT subject and database role. It does not establish real browser login sessions.
- Run bash tests/legion_local.sh from the repository root for a disposable offline PostgreSQL 17 test (Docker pulls the image first). Only this local container simulates claims and receipts with the staging pause constraint removed inside a rolled-back transaction.
- Run python tests/test_legion.py with Playwright and system Chromium for mocked browser checks. All network traffic is intercepted.

## Verified

Hosted staging and local SQL checks passed for staff mission creation, six assignments, draft resume, second staff isolation, owner review, memory approval, dispatch, duplicate rejection, short lead rejection, owner approval, paused claim rejection, immutable content and audit protection. After rollback the hosted project retained 1,005 recordings, zero missions, zero dispatches, zero social decisions and a paused runtime. Local-only claim, duplicate and receipt tests passed. Mocked owner, producer and guest browser checks passed, including finding the final recording across three pages. The vault now loads ordered batches of 500 with count and duplicate checks. It still holds all lyrics in browser memory. Move search and detail retrieval server-side if volume grows.

## Still open for Claude

1. Obtain the actual Ollama worker source and model configuration. Verify local generation, timeouts, restart, duplicate handling and returned draft persistence with no real provider access. No worker was present in the checkout.
2. Prepare a staging-only frontend using the staging URL and publishable key for both HQ and LEGION. Create temporary sign-in accounts through an approved secure channel. Test HQ session sharing, account switching during pending requests, inactive staff and direct links. Database role checks do not cover Auth or PostgREST. The subset covers LEGION, not every HQ module.
3. Test concurrent operator claims and receipt reconciliation in an isolated provider simulator. Keep hosted staging locked. Do not promote the staging-only pause constraint to production.
4. Remove or replace the rejected Supabase token in the hustle-legend-records Codex environment settings. The connected Supabase integration worked independently. No token was required in the repository.
5. Require explicit approval before a paid project, PR or merge. Nothing should be deployed under this task.
