-- Tests for sql/legion_social_queue_guards.sql.
-- Run on a disposable database loaded with staging/schema.sql and
-- staging/seed.sql, WITHOUT staging/guard.sql. The setup rows and the
-- migration are committed (the migration has its own transaction); the tests
-- after it are rolled back. Never run on production or hosted staging.
\set ON_ERROR_STOP on

-- Expect a statement to fail with a message containing the given text.
CREATE FUNCTION pg_temp.expect_error(stmt text, needle text) RETURNS void
LANGUAGE plpgsql AS $$
BEGIN
  BEGIN
    EXECUTE stmt;
  EXCEPTION WHEN OTHERS THEN
    IF position(needle IN SQLERRM) = 0 THEN
      RAISE EXCEPTION 'Expected "%" but got "%" for: %', needle, SQLERRM, stmt;
    END IF;
    RETURN;
  END;
  RAISE EXCEPTION 'Expected failure "%" but it succeeded: %', needle, stmt;
END $$;
GRANT EXECUTE ON FUNCTION pg_temp.expect_error(text,text) TO authenticated, service_role;

-- The local roles mirror Supabase: the service role bypasses row-level security.
ALTER ROLE service_role BYPASSRLS;
INSERT INTO public.legion_runtime_control(singleton, outbound_paused) VALUES (true, false)
  ON CONFLICT (singleton) DO UPDATE SET outbound_paused = false;

-- A legacy row with a blank destination, created before the migration.
INSERT INTO public.legion_social_queue(platform, account_ref, publish_at, caption, rationale)
VALUES ('linkedin', '  ', now() + interval '20 days', 'Legacy blank destination', 'QA');

-- Apply the migration twice to show it can be re-run.
\ir ../sql/legion_social_queue_guards.sql
\ir ../sql/legion_social_queue_guards.sql
BEGIN;

SET LOCAL ROLE service_role;
DO $$ BEGIN
  PERFORM pg_temp.expect_error($q$INSERT INTO public.legion_social_queue(platform,account_ref,publish_at,caption,rationale,state)
    VALUES ('facebook','sandbox.invalid',now()+interval '9 days','Pre-approved','QA','approved')$q$, 'Only fresh proposals');
  PERFORM pg_temp.expect_error($q$INSERT INTO public.legion_social_queue(platform,account_ref,publish_at,caption,rationale,approved_by)
    VALUES ('facebook','sandbox.invalid',now()+interval '9 days','Forged approver','QA','00000000-0000-4000-8000-000000000001')$q$, 'Only fresh proposals');
  PERFORM pg_temp.expect_error($q$INSERT INTO public.legion_social_queue(platform,account_ref,publish_at,caption,rationale,receipt)
    VALUES ('facebook','sandbox.invalid',now()+interval '9 days','Early receipt','QA','x')$q$, 'Only fresh proposals');
  PERFORM pg_temp.expect_error($q$INSERT INTO public.legion_social_queue(platform,account_ref,publish_at,caption,rationale)
    VALUES ('facebook','',now()+interval '9 days','No destination','QA')$q$, 'destination required');
  -- A normal proposal still works.
  INSERT INTO public.legion_social_queue(platform,account_ref,publish_at,caption,rationale)
    VALUES ('facebook','sandbox.invalid',now()+interval '9 days','Second proposal','QA');
END $$;

-- The owner approves through the browser's only permitted column.
RESET ROLE;
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claim.sub = '00000000-0000-4000-8000-000000000001';
UPDATE public.legion_social_queue SET state = 'approved' WHERE caption = 'Synthetic only';
DO $$ BEGIN
  IF NOT EXISTS (SELECT FROM public.legion_social_queue WHERE caption = 'Synthetic only'
                 AND state = 'approved' AND approved_by = auth.uid() AND approved_at IS NOT NULL) THEN
    RAISE EXCEPTION 'Owner approval was not stamped';
  END IF;
  PERFORM pg_temp.expect_error($q$UPDATE public.legion_social_queue SET state='approved' WHERE caption='Legacy blank destination'$q$, 'destination required');
END $$;
-- Rejecting the blank legacy row is still allowed.
UPDATE public.legion_social_queue SET state = 'rejected' WHERE caption = 'Legacy blank destination';
DO $$ BEGIN
  IF NOT EXISTS (SELECT FROM public.legion_social_queue WHERE caption = 'Legacy blank destination' AND state = 'rejected') THEN
    RAISE EXCEPTION 'Blank destination row could not be rejected';
  END IF;
END $$;

-- The operator, as the service role.
RESET ROLE;
SET LOCAL ROLE service_role;
DO $$ BEGIN
  PERFORM pg_temp.expect_error($q$UPDATE public.legion_social_queue SET approved_by='00000000-0000-4000-8000-000000000002' WHERE caption='Synthetic only'$q$, 'server managed');
  PERFORM pg_temp.expect_error($q$UPDATE public.legion_social_queue SET state='claimed', approved_at=now()+interval '1 minute' WHERE caption='Synthetic only'$q$, 'server managed');
  PERFORM pg_temp.expect_error($q$UPDATE public.legion_social_queue SET state='claimed', claimed_at=now()-interval '1 day' WHERE caption='Synthetic only'$q$, 'server managed');
  PERFORM pg_temp.expect_error($q$UPDATE public.legion_social_queue SET state='claimed', receipt='early' WHERE caption='Synthetic only'$q$, 'server managed');
END $$;

-- An approval stops counting once the approver is no longer an active owner.
UPDATE public.staff_profiles SET active = false WHERE user_id = '00000000-0000-4000-8000-000000000001';
DO $$ BEGIN
  PERFORM pg_temp.expect_error($q$UPDATE public.legion_social_queue SET state='claimed' WHERE caption='Synthetic only'$q$, 'no longer an active owner');
END $$;
UPDATE public.staff_profiles SET active = true, role = 'producer' WHERE user_id = '00000000-0000-4000-8000-000000000001';
DO $$ BEGIN
  PERFORM pg_temp.expect_error($q$UPDATE public.legion_social_queue SET state='claimed' WHERE caption='Synthetic only'$q$, 'no longer an active owner');
END $$;
UPDATE public.staff_profiles SET role = 'owner' WHERE user_id = '00000000-0000-4000-8000-000000000001';

-- With an active owner, claim then receipt still work.
UPDATE public.legion_social_queue SET state = 'claimed' WHERE caption = 'Synthetic only';
DO $$ BEGIN
  IF NOT EXISTS (SELECT FROM public.legion_social_queue WHERE caption='Synthetic only' AND state='claimed' AND claimed_at IS NOT NULL) THEN
    RAISE EXCEPTION 'Claim did not stamp claimed_at';
  END IF;
  -- A second claim of the same post does nothing.
  UPDATE public.legion_social_queue SET state='claimed' WHERE caption='Synthetic only' AND state='approved';
  IF FOUND THEN RAISE EXCEPTION 'Duplicate claim'; END IF;
  PERFORM pg_temp.expect_error($q$UPDATE public.legion_social_queue SET state='scheduled' WHERE caption='Synthetic only'$q$, 'receipt required');
END $$;
UPDATE public.legion_social_queue SET state = 'scheduled', receipt = 'synthetic receipt' WHERE caption = 'Synthetic only';
DO $$ BEGIN
  PERFORM pg_temp.expect_error($q$UPDATE public.legion_social_queue SET receipt='rewritten' WHERE caption='Synthetic only'$q$, 'server managed');
END $$;

RESET ROLE;
ROLLBACK;
\echo 'LEGION social queue guard tests passed'
