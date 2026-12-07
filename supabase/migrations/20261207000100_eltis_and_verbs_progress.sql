-- Durable ELTiS progress, active verb training progress, sealed server-side ELTiS exam sessions,
-- and dedicated push subscription storage (migrated cleanly off sparky_media_progress).
begin;

create table if not exists public.sparky_eltis_progress (
  account_key text primary key check (length(account_key) = 64),
  revision bigint not null default 0 check (revision >= 0),
  state jsonb not null check (jsonb_typeof(state) = 'object'),
  updated_at timestamptz not null default now()
);

create table if not exists public.sparky_verb_progress (
  account_key text primary key check (length(account_key) = 64),
  revision bigint not null default 0 check (revision >= 0),
  state jsonb not null check (jsonb_typeof(state) = 'object'),
  updated_at timestamptz not null default now()
);

create table if not exists public.sparky_eltis_exam_sessions (
  id text primary key check (length(id) between 8 and 100),
  account_key text not null check (length(account_key) = 64),
  mode text not null check (mode in ('full-50', 'sprint-24')),
  status text not null default 'active' check (status in ('active', 'completed', 'abandoned')),
  state jsonb not null check (jsonb_typeof(state) = 'object'),
  revision bigint not null default 0 check (revision >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists sparky_eltis_exam_sessions_account_status_idx
  on public.sparky_eltis_exam_sessions (account_key, status, updated_at desc);

create table if not exists public.sparky_push_subscriptions (
  account_key text not null check (length(account_key) = 64),
  device_id text not null check (device_id ~ '^push-sub-[a-f0-9]{64}$'),
  revision bigint not null default 1 check (revision >= 1),
  state jsonb not null check (jsonb_typeof(state) = 'object'),
  updated_at timestamptz not null default now(),
  primary key (account_key, device_id)
);

create unique index if not exists sparky_push_subscriptions_device_uidx
  on public.sparky_push_subscriptions (device_id);

alter table public.sparky_eltis_progress enable row level security;
alter table public.sparky_verb_progress enable row level security;
alter table public.sparky_eltis_exam_sessions enable row level security;
alter table public.sparky_push_subscriptions enable row level security;

revoke all on public.sparky_eltis_progress, public.sparky_verb_progress,
  public.sparky_eltis_exam_sessions, public.sparky_push_subscriptions from public, anon, authenticated;

grant select, insert, update on public.sparky_eltis_progress, public.sparky_verb_progress to service_role;
grant select, insert, update, delete on public.sparky_eltis_exam_sessions, public.sparky_push_subscriptions to service_role;

-- Safely migrate legacy push subscriptions out of sparky_media_progress (preserving all Musify rows).
do $$
begin
  if to_regclass('public.sparky_media_progress') is not null then
    with ranked as (
      select
        account_key,
        track_id,
        greatest(1, coalesce(revision, 1)) as revision,
        state,
        coalesce(updated_at, now()) as updated_at,
        row_number() over (partition by track_id order by updated_at desc nulls last) as rn
      from public.sparky_media_progress
      where track_id ~ '^push-sub-[a-f0-9]{64}$'
    )
    insert into public.sparky_push_subscriptions (account_key, device_id, revision, state, updated_at)
    select account_key, track_id, revision, state, updated_at
    from ranked
    where rn = 1
    on conflict do nothing;

    delete from public.sparky_media_progress
    where track_id like 'push-sub-%';
  end if;
end $$;

-- Update notification RPCs to use sparky_push_subscriptions instead of sparky_media_progress when present.
do $$
begin
  if to_regclass('public.sparky_notification_preferences') is not null then
    execute $fn$
      create or replace function public.sparky_notification_init(p_account text) returns void
      language plpgsql set search_path=public as $body$
      begin
        insert into sparky_notification_preferences(account_key, push_enabled)
        values (
          p_account,
          exists(select 1 from sparky_push_subscriptions where account_key = p_account)
        )
        on conflict (account_key) do nothing;
      end $body$;
    $fn$;

    execute $fn$
      create or replace function public.sparky_push_register(p_account text, p_device text, p_state jsonb) returns void
      language plpgsql set search_path=public as $body$
      begin
        perform pg_advisory_xact_lock(hashtextextended(p_device, 0));
        delete from sparky_push_subscriptions where device_id = p_device and account_key <> p_account;
        insert into sparky_push_subscriptions(account_key, device_id, revision, state, updated_at)
        values (p_account, p_device, 1, p_state, now())
        on conflict (account_key, device_id) do update
          set state = excluded.state,
              revision = sparky_push_subscriptions.revision + 1,
              updated_at = now();
        perform sparky_notification_init(p_account);
      end $body$;
    $fn$;

    execute $fn$
      create or replace function public.sparky_notification_claim(p_account text, p_notification uuid, p_device text, p_progress_revision bigint)
      returns boolean language plpgsql set search_path=public as $body$
      declare v_pref sparky_notification_preferences; v_kind text; v_delivery sparky_notification_deliveries;
      begin
        select * into v_pref from sparky_notification_preferences where account_key = p_account for update;
        if not found or not v_pref.push_enabled or v_pref.last_activity_at > now() - interval '60 minutes' or v_pref.active_until > now() then
          return false;
        end if;
        select kind into v_kind from sparky_notifications
        where account_key = p_account and id = p_notification and reminder_day = (now() at time zone 'America/Sao_Paulo')::date;
        if not found or (v_kind = 'review' and not v_pref.review) or (v_kind = 'resume' and not v_pref.resume) or (v_kind = 'daily-goal' and not v_pref.daily_goal) then
          return false;
        end if;
        if p_progress_revision is not null and not exists(select 1 from sparky_account_progress where account_key = p_account and revision = p_progress_revision) then
          return false;
        end if;
        if not exists(select 1 from sparky_push_subscriptions where account_key = p_account and device_id = p_device) then
          return false;
        end if;
        select * into v_delivery from sparky_notification_deliveries where notification_id = p_notification and device_id = p_device for update;
        if found then
          if v_delivery.status <> 'retry' or v_delivery.attempts >= 3 or v_delivery.updated_at > now() - interval '1 minute' then
            return false;
          end if;
          update sparky_notification_deliveries
            set status = 'sending', attempts = attempts + 1, updated_at = now()
            where notification_id = p_notification and device_id = p_device;
        else
          insert into sparky_notification_deliveries(notification_id, device_id, status)
          values (p_notification, p_device, 'sending');
        end if;
        return true;
      end $body$;
    $fn$;

    revoke all on function public.sparky_notification_init(text) from public, anon, authenticated;
    revoke all on function public.sparky_push_register(text, text, jsonb) from public, anon, authenticated;
    revoke all on function public.sparky_notification_claim(text, uuid, text, bigint) from public, anon, authenticated;
    grant execute on function public.sparky_notification_init(text) to service_role;
    grant execute on function public.sparky_push_register(text, text, jsonb) to service_role;
    grant execute on function public.sparky_notification_claim(text, uuid, text, bigint) to service_role;
  end if;
end $$;

commit;
