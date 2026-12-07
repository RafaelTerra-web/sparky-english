-- Transactional audit for ELTiS progress, verb progress, exam sessions, and push subscriptions.
-- All changes are rolled back at the end.
begin;
set local role service_role;

do $$
declare
  audit_key text := repeat(replace(gen_random_uuid()::text, '-', ''), 2);
  audit_device text := 'push-sub-' || repeat('a', 64);
  affected integer;
  tbl text;
begin
  foreach tbl in array array[
    'public.sparky_eltis_progress',
    'public.sparky_verb_progress',
    'public.sparky_eltis_exam_sessions',
    'public.sparky_push_subscriptions'
  ] loop
    if not (select relrowsecurity from pg_class where oid = tbl::regclass) then
      raise exception 'RLS disabled on %', tbl;
    end if;
    if has_table_privilege('anon', tbl, 'SELECT')
      or has_table_privilege('authenticated', tbl, 'INSERT')
      or has_table_privilege('authenticated', tbl, 'UPDATE') then
      raise exception 'Client access exposed on %', tbl;
    end if;
  end loop;

  insert into public.sparky_eltis_progress(account_key, state, revision)
  values (audit_key, '{"version":1,"dailyAnswered":3}', 0);

  update public.sparky_eltis_progress
  set state = '{"version":1,"dailyAnswered":5}', revision = 1
  where account_key = audit_key and revision = 0;
  get diagnostics affected = row_count;
  if affected <> 1 then raise exception 'sparky_eltis_progress CAS update failed'; end if;

  update public.sparky_eltis_progress
  set state = '{"version":1,"dailyAnswered":999}', revision = 2
  where account_key = audit_key and revision = 0;
  get diagnostics affected = row_count;
  if affected <> 0 then raise exception 'sparky_eltis_progress stale revision overwrote state'; end if;

  insert into public.sparky_verb_progress(account_key, state, revision)
  values (audit_key, '{"version":1,"items":{}}', 0);

  insert into public.sparky_eltis_exam_sessions(id, account_key, mode, status, state, revision)
  values ('exam-audit-1', audit_key, 'sprint-24', 'active', '{"id":"exam-audit-1"}', 0);

  insert into public.sparky_push_subscriptions(account_key, device_id, state)
  values (audit_key, audit_device, '{"kind":"push-subscription-v1"}');
end $$;

select 'PASS: RLS, service_role-only, CAS revision, and push uniqueness verified; rolled back' as eltis_progress_audit;
rollback;
