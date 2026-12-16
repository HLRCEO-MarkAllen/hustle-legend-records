# LEGION v15 review

Changes live in legion.html and hq-v2.html. Start from the signed-in HQ Command menu. Workspace fragments support bookmarks and browser history. Owner-only social approval now checks the reviewed content and time against the saved proposal. The separate operator and database policies remain responsible for actual enforcement.

## Verification

From the repository root, install Python Playwright and system Chromium, then run `python tests/test_legion.py`. The test intercepts network access and simulates owner, producer and guest sessions. It exercises workspace navigation, viewport width, catalog search, stale approval rejection, refresh and sign-out. Read-only metadata checks found the referenced LEGION relations and RPC names and matched direct select columns. No live writes or operator runs were tested.

## Remaining work for Claude

1. In staging, verify real HQ session sharing and row-level access with two separate staff accounts and an owner. Test account changes during pending requests. Verify both HQ entry and direct links.
2. Exercise mission creation, manual and on-device drafts, resume, memory review, work packets and dispatch against staging data. Confirm idempotency and partial failure recovery. The separate Ollama worker is outside this checkout. Obtain its source and verify claim and receipt handling.
3. With a sandbox provider, test proposal changes, withdrawal, pause and resume, duplicate claims, stale schedules and receipts. Enforce approval invariants server-side. Keep real outbound jobs disabled in the test environment.
4. Confirm requirements for external collection and any additional automation before expanding access. Sentinel currently reads saved observations. Review the 1,000-record vault limit before the catalog approaches it.
5. After staging verification, review the diff against current main, merge through the normal release process and smoke-test the deployed HQ link. No production deployment is included.
