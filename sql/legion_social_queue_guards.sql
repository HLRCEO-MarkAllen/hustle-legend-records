-- LEGION social queue: server-side integrity checks for production.
--
-- Adds the checks that staging/guard.sql tested, without the staging-only
-- pause constraint. The existing approval rules in legion_private.social_guard
-- (owner approval, two-hour lead, locked content, valid transitions, receipts)
-- are unchanged.
--
-- What this adds:
--   1. Inserts must be fresh proposals: state 'proposed' with no approval,
--      claim or receipt values, from any role, including the service role.
--   2. Approval and claim fields (approved_by, approved_at, claimed_at), id and
--      created_at cannot be written directly. social_guard still stamps them.
--      receipt can only be written while a row is leaving 'claimed'.
--   3. A claim needs the approver to still be an active owner.
--   4. A destination (account_ref) must be present on insert, approval and claim.
--      Rejection stays possible, so bad rows can still be cleared.
--
-- Trigger order: BEFORE triggers on the same event run in name order.
-- legion_social_check sorts before legion_social_guard and
-- legion_social_pause, so it sees the values the caller sent before
-- social_guard stamps the approval and claim fields.
--
-- Safe to run more than once. Runs in one transaction.

BEGIN;

-- Preflight: rows the new rules would leave stuck. Report them, do not fail.
DO $$
DECLARE
  blank_dest int;
  orphan_approvals int;
BEGIN
  SELECT count(*) INTO blank_dest FROM public.legion_social_queue
   WHERE state IN ('proposed','approved') AND nullif(trim(account_ref),'') IS NULL;
  SELECT count(*) INTO orphan_approvals FROM public.legion_social_queue q
   WHERE q.state = 'approved' AND NOT EXISTS (
     SELECT 1 FROM public.staff_profiles s
      WHERE s.user_id = q.approved_by AND s.active AND s.role::text = 'owner');
  IF blank_dest > 0 THEN
    RAISE NOTICE '% open social proposal(s) have no destination. They can be rejected but not approved or claimed.', blank_dest;
  END IF;
  IF orphan_approvals > 0 THEN
    RAISE NOTICE '% approved social post(s) have an approver who is no longer an active owner. They cannot be claimed until rejected and proposed again.', orphan_approvals;
  END IF;
END $$;

CREATE OR REPLACE FUNCTION legion_private.social_integrity()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.state <> 'proposed'
       OR NEW.approved_by IS NOT NULL OR NEW.approved_at IS NOT NULL
       OR NEW.claimed_at IS NOT NULL OR NEW.receipt IS NOT NULL THEN
      RAISE EXCEPTION 'Only fresh proposals may enter the social queue';
    END IF;
    IF nullif(trim(NEW.account_ref),'') IS NULL THEN
      RAISE EXCEPTION 'Social proposal destination required';
    END IF;
    RETURN NEW;
  END IF;

  IF NEW.id IS DISTINCT FROM OLD.id OR NEW.created_at IS DISTINCT FROM OLD.created_at
     OR (NEW.approved_by, NEW.approved_at, NEW.claimed_at)
        IS DISTINCT FROM (OLD.approved_by, OLD.approved_at, OLD.claimed_at)
     OR (NEW.receipt IS DISTINCT FROM OLD.receipt AND OLD.state <> 'claimed') THEN
    RAISE EXCEPTION 'Social queue audit fields are server managed';
  END IF;

  IF NEW.state IN ('approved','claimed') AND NEW.state IS DISTINCT FROM OLD.state
     AND nullif(trim(NEW.account_ref),'') IS NULL THEN
    RAISE EXCEPTION 'Social proposal destination required';
  END IF;

  IF NEW.state = 'claimed' AND OLD.state = 'approved' AND NOT EXISTS (
       SELECT 1 FROM public.staff_profiles s
        WHERE s.user_id = OLD.approved_by AND s.active AND s.role::text = 'owner') THEN
    RAISE EXCEPTION 'Approver is no longer an active owner; propose again';
  END IF;

  RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION legion_private.social_integrity() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS legion_social_check ON public.legion_social_queue;
CREATE TRIGGER legion_social_check
  BEFORE INSERT OR UPDATE ON public.legion_social_queue
  FOR EACH ROW EXECUTE FUNCTION legion_private.social_integrity();

COMMIT;
