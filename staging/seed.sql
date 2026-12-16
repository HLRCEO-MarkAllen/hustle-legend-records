-- Synthetic identities with no email, password or login.
INSERT INTO auth.users(id) SELECT ('00000000-0000-4000-8000-00000000000'||i)::uuid FROM generate_series(1,3) i;
INSERT INTO public.staff_profiles(user_id,display_name,role) VALUES
('00000000-0000-4000-8000-000000000001','Test Owner','owner'),
('00000000-0000-4000-8000-000000000002','Test A','producer'),
('00000000-0000-4000-8000-000000000003','Test B','contributor');
INSERT INTO public.legion_directory SELECT 'L'||lpad(i::text,3,'0'),'Synthetic','Test role '||i FROM generate_series(1,200) i;
INSERT INTO public.hq_rights(title) SELECT 'Synthetic '||lpad(i::text,4,'0') FROM generate_series(1,1005) i;
INSERT INTO public.legion_action_intelligence(source_type,source_id,title,priority,evidence,next_action)
SELECT 'rights',id,title,90,'Fixture','Check worksheet' FROM public.hq_rights WHERE title='Synthetic 0001';
INSERT INTO public.legion_social_queue(platform,account_ref,publish_at,caption,rationale)
VALUES ('facebook','sandbox.invalid',now()+interval '30 days','Synthetic only','QA'),
('linkedin','sandbox.invalid',now()+interval '10 minutes','Too soon','QA');
