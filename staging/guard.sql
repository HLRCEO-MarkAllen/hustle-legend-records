-- Staging only. No external workers, cron or provider credentials.
CREATE FUNCTION legion_private.check_proposal() RETURNS trigger LANGUAGE plpgsql
SET search_path='' AS $$
BEGIN
 IF TG_OP='INSERT' THEN
   IF NEW.state<>'proposed' OR NEW.approved_by IS NOT NULL OR NEW.approved_at IS NOT NULL
      OR NEW.claimed_at IS NOT NULL OR NEW.receipt IS NOT NULL THEN
     RAISE EXCEPTION 'Only fresh proposals may enter the queue';
   END IF;
 ELSE
   IF NEW.id<>OLD.id OR NEW.created_at<>OLD.created_at
      OR (NEW.approved_by,NEW.approved_at,NEW.claimed_at) IS DISTINCT FROM
         (OLD.approved_by,OLD.approved_at,OLD.claimed_at)
      OR (NEW.receipt IS DISTINCT FROM OLD.receipt AND OLD.state<>'claimed') THEN
     RAISE EXCEPTION 'Queue audit fields are server managed';
   END IF;
   IF NEW.state='claimed' AND NOT EXISTS (
     SELECT 1 FROM public.staff_profiles WHERE user_id=OLD.approved_by AND active AND role='owner'
   ) THEN RAISE EXCEPTION 'Active approver required'; END IF;
 END IF;
 IF nullif(trim(NEW.account_ref),'') IS NULL THEN RAISE EXCEPTION 'Missing destination'; END IF;
 RETURN NEW;
END $$;
-- Alphabetical order runs this before legion_social_guard stamps audit fields.
CREATE TRIGGER legion_check_proposal BEFORE INSERT OR UPDATE ON public.legion_social_queue
FOR EACH ROW EXECUTE FUNCTION legion_private.check_proposal();
REVOKE ALL ON FUNCTION legion_private.check_proposal() FROM PUBLIC,anon,authenticated;
ALTER TABLE public.legion_runtime_control ADD CONSTRAINT staging_always_paused CHECK (outbound_paused);
