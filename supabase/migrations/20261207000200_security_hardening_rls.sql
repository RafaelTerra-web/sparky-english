-- Security hardening for legacy tables, RLS policies, and event trigger function.

do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke all on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end $$;

do $$
declare
  t text;
begin
  foreach t in array array[
    'public.invites',
    'public.exercise_sets',
    'public.exercise_items'
  ] loop
    if to_regclass(t) is not null then
      execute format('revoke all on table %s from public, anon, authenticated', t);
    end if;
  end loop;

  foreach t in array array[
    'public.profiles',
    'public.courses',
    'public.modules',
    'public.lessons',
    'public.lesson_steps',
    'public.exercise_attempts',
    'public.review_items',
    'public.study_sessions',
    'public.xp_events',
    'public.mascot_events'
  ] loop
    if to_regclass(t) is not null then
      execute format('revoke all on table %s from public, anon', t);
      execute format('revoke truncate, trigger, references on table %s from authenticated', t);
    end if;
  end loop;
end $$;

do $$
begin
  if to_regclass('public.profiles') is not null then
    drop policy if exists "users read their profile" on public.profiles;
    create policy "users read their profile"
      on public.profiles
      for select
      to authenticated
      using ((select auth.uid()) = id);

    drop policy if exists "users update their profile" on public.profiles;
    create policy "users update their profile"
      on public.profiles
      for update
      to authenticated
      using ((select auth.uid()) = id)
      with check (
        (select auth.uid()) = id
        and role = (select p.role from public.profiles p where p.id = (select auth.uid()))
      );
  end if;

  if to_regclass('public.courses') is not null then
    drop policy if exists "learners read published courses" on public.courses;
    create policy "learners read published courses"
      on public.courses
      for select
      to authenticated
      using (
        published = true
        or exists (
          select 1
          from public.profiles
          where profiles.id = (select auth.uid())
            and profiles.role = any (array['owner'::public.sparky_role, 'editor'::public.sparky_role])
        )
      );
  end if;

  if to_regclass('public.modules') is not null then
    drop policy if exists "learners read published modules" on public.modules;
    create policy "learners read published modules"
      on public.modules
      for select
      to authenticated
      using (
        published = true
        or exists (
          select 1
          from public.profiles
          where profiles.id = (select auth.uid())
            and profiles.role = any (array['owner'::public.sparky_role, 'editor'::public.sparky_role])
        )
      );
  end if;

  if to_regclass('public.lessons') is not null then
    drop policy if exists "learners read published lessons" on public.lessons;
    create policy "learners read published lessons"
      on public.lessons
      for select
      to authenticated
      using (
        published = true
        or exists (
          select 1
          from public.profiles
          where profiles.id = (select auth.uid())
            and profiles.role = any (array['owner'::public.sparky_role, 'editor'::public.sparky_role])
        )
      );
  end if;

  if to_regclass('public.lesson_steps') is not null then
    drop policy if exists "learners read lesson steps" on public.lesson_steps;
    create policy "learners read lesson steps"
      on public.lesson_steps
      for select
      to authenticated
      using (
        exists (
          select 1
          from public.lessons
          where lessons.id = lesson_steps.lesson_id
            and (
              lessons.published = true
              or exists (
                select 1
                from public.profiles
                where profiles.id = (select auth.uid())
                  and profiles.role = any (array['owner'::public.sparky_role, 'editor'::public.sparky_role])
              )
            )
        )
      );
  end if;

  if to_regclass('public.exercise_attempts') is not null then
    drop policy if exists "users manage own attempts" on public.exercise_attempts;
    create policy "users manage own attempts"
      on public.exercise_attempts
      for all
      to authenticated
      using ((select auth.uid()) = user_id)
      with check ((select auth.uid()) = user_id);
  end if;

  if to_regclass('public.review_items') is not null then
    drop policy if exists "users manage own reviews" on public.review_items;
    create policy "users manage own reviews"
      on public.review_items
      for all
      to authenticated
      using ((select auth.uid()) = user_id)
      with check ((select auth.uid()) = user_id);
  end if;

  if to_regclass('public.study_sessions') is not null then
    drop policy if exists "users manage own sessions" on public.study_sessions;
    create policy "users manage own sessions"
      on public.study_sessions
      for all
      to authenticated
      using ((select auth.uid()) = user_id)
      with check ((select auth.uid()) = user_id);
  end if;

  if to_regclass('public.xp_events') is not null then
    drop policy if exists "users read own xp" on public.xp_events;
    create policy "users read own xp"
      on public.xp_events
      for select
      to authenticated
      using ((select auth.uid()) = user_id);
  end if;

  if to_regclass('public.mascot_events') is not null then
    drop policy if exists "users read own mascot events" on public.mascot_events;
    create policy "users read own mascot events"
      on public.mascot_events
      for select
      to authenticated
      using ((select auth.uid()) = user_id);
  end if;
end $$;
