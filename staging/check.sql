-- Run as database administrator on isolated staging only. Roll back all test writes.
BEGIN;
DO $$ BEGIN
 IF NOT EXISTS (SELECT FROM pg_constraint WHERE conname='staging_always_paused') THEN RAISE EXCEPTION 'Wrong environment'; END IF;
 IF has_table_privilege('anon','public.legion_operations','select') THEN RAISE EXCEPTION 'Guest access'; END IF;
END $$;
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claim.sub='00000000-0000-4000-8000-000000000002';
DO $$ BEGIN
 PERFORM public.legion_create_operation('Synthetic campaign','revenue');
 IF (SELECT count(*) FROM public.legion_operation_steps)<>6 THEN RAISE EXCEPTION 'Mission steps'; END IF;
 UPDATE public.legion_operation_steps SET draft='Human draft' WHERE position=1;
 INSERT INTO public.legion_memory(category,title,body) VALUES ('research','Synthetic','QA only');
 IF EXISTS(SELECT FROM public.legion_social_queue) THEN RAISE EXCEPTION 'Staff social access'; END IF;
END $$;
SET LOCAL request.jwt.claim.sub='00000000-0000-4000-8000-000000000003';
DO $$ BEGIN
 IF EXISTS(SELECT FROM public.legion_operations) OR EXISTS(SELECT FROM public.legion_operation_steps)
 OR EXISTS(SELECT FROM public.legion_memory) THEN RAISE EXCEPTION 'Cross-staff disclosure'; END IF;
END $$;
SET LOCAL request.jwt.claim.sub='00000000-0000-4000-8000-000000000002';
DO $$ BEGIN
 IF (SELECT count(*) FROM public.legion_operation_steps WHERE draft IS NOT NULL)<>1 THEN RAISE EXCEPTION 'Resume'; END IF;
 UPDATE public.legion_operation_steps SET draft='Remaining draft' WHERE position>1;
END $$;
SET LOCAL request.jwt.claim.sub='00000000-0000-4000-8000-000000000001';
DO $$ DECLARE src uuid; tid uuid; BEGIN
 UPDATE public.legion_operations SET review_status='reviewed';
 IF NOT FOUND THEN RAISE EXCEPTION 'Review'; END IF;
 UPDATE public.legion_memory SET review_status='approved';
 IF NOT FOUND THEN RAISE EXCEPTION 'Memory'; END IF;
 SELECT source_id INTO STRICT src FROM public.legion_action_intelligence;
 tid:=public.legion_dispatch_action('rights',src,'00000000-0000-4000-8000-000000000002','QA',NULL);
 IF NOT EXISTS(SELECT FROM public.hq_tasks WHERE id=tid) THEN RAISE EXCEPTION 'Dispatch'; END IF;
 BEGIN
 PERFORM public.legion_dispatch_action('rights',src,'00000000-0000-4000-8000-000000000002','QA',NULL);
 RAISE EXCEPTION 'Duplicate accepted';
 EXCEPTION WHEN raise_exception THEN IF SQLERRM<>'Already dispatched' THEN RAISE; END IF; END;
 BEGIN
 UPDATE public.legion_social_queue SET state='approved' WHERE platform='linkedin';
 RAISE EXCEPTION 'Short lead accepted';
 EXCEPTION WHEN raise_exception THEN IF SQLERRM NOT LIKE '%two hours%' THEN RAISE; END IF; END;
 UPDATE public.legion_social_queue SET state='approved' WHERE platform='facebook';
 IF NOT EXISTS(SELECT FROM public.legion_social_queue WHERE approved_by=auth.uid() AND approved_at IS NOT NULL) THEN RAISE EXCEPTION 'Approval'; END IF;
END $$;
RESET ROLE;
DO $$ BEGIN
 BEGIN
 UPDATE public.legion_social_queue SET state='claimed' WHERE platform='facebook';
 RAISE EXCEPTION 'Claim accepted';
 EXCEPTION WHEN raise_exception THEN IF SQLERRM NOT LIKE '%paused%' THEN RAISE; END IF; END;
 BEGIN
 UPDATE public.legion_social_queue SET caption='Changed' WHERE platform='facebook';
 RAISE EXCEPTION 'Changed content accepted';
 EXCEPTION WHEN raise_exception THEN IF SQLERRM NOT LIKE '%immutable%' THEN RAISE; END IF; END;
 BEGIN
 UPDATE public.legion_social_queue SET approved_at=now()+interval '1 day' WHERE platform='facebook';
 RAISE EXCEPTION 'Changed audit accepted';
 EXCEPTION WHEN raise_exception THEN IF SQLERRM NOT LIKE '%server managed%' THEN RAISE; END IF; END;
END $$;
SET LOCAL ROLE authenticated;
UPDATE public.legion_social_queue SET state='rejected' WHERE platform='facebook';
SET LOCAL request.jwt.claim.sub='00000000-0000-4000-8000-000000000003';
DO $$ BEGIN
 IF NOT EXISTS(SELECT FROM public.legion_memory) THEN RAISE EXCEPTION 'Approved memory'; END IF;
END $$;
ROLLBACK;
