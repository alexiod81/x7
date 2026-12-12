-- 009 · Account di prova, sospensione e pannello admin (alessio 12/12/2026)
-- (eseguire DOPO 004_statistiche.sql, 006_famiglia.sql e 007_lista_attesa.sql; indipendente da 008_segnalazioni.sql)
--
-- - Un account di prova ha accesso completo finché lo usa. Se non entra per 7 giorni o più, viene sospeso:
--   non può più usare il portale (vede un messaggio chiaro) finché alessio non lo riattiva.
-- - alessio, dal pannello /admin, vede tutti gli account, il loro stato e quanto usano il portale,
--   e può sospendere o riattivare chiunque (tranne gli admin).
-- - Gli account di prova si creano dal pannello: l'invito parte dal Worker con la chiave segreta (mai nel browser).
-- Si può rieseguire senza danni.

-- ---------- 1. Stato di ogni account ----------
create table if not exists account_access (
  user_id uuid primary key references auth.users (id) on delete cascade,
  trial boolean not null default false,          -- account di prova: accesso completo, si sospende dopo 7 giorni senza accesso
  suspended_at timestamptz,                      -- non null = sospeso
  suspended_reason text check (suspended_reason in ('auto', 'manuale')),
  last_seen timestamptz,                         -- ultimo accesso al portale (aggiornato da access_touch)
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table account_access enable row level security;
-- la famiglia vede lo stato del titolare (serve al portale e al Worker); nessuno lo può cambiare da fuori
drop policy if exists family_access_read on account_access;
create policy family_access_read on account_access for select using (in_my_family(user_id));
grant select on account_access to authenticated;

-- Giorni senza accesso dopo cui una prova si sospende da sola.
create or replace function trial_idle_days() returns int language sql immutable as $$ select 7 $$;

-- Una riga è "sospesa" se lo è già, oppure se è una prova ferma da 7 giorni o più (vale subito, anche prima che venga salvato).
create or replace function access_is_suspended(a account_access) returns boolean language sql stable as $$
  select a.suspended_at is not null
      or (a.trial and coalesce(a.last_seen, a.created_at) < now() - make_interval(days => trial_idle_days()))
$$;

-- Stato dell'utente collegato (contano la sua riga e quella del titolare della famiglia). Solo lettura: lo usa il Worker.
create or replace function my_access() returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'trial', coalesce(bool_or(a.trial), false),
    'suspended', coalesce(bool_or(access_is_suspended(a)), false)
                 and not exists (select 1 from app_admin where user_id = auth.uid()),
    'reason', max(case when a.suspended_at is not null then a.suspended_reason
                       when access_is_suspended(a) then 'auto' end),
    'trial_until', min(case when a.trial and a.suspended_at is null
                            then coalesce(a.last_seen, a.created_at) + make_interval(days => trial_idle_days()) end)
  )
  from account_access a
  where a.user_id in (auth.uid(), family_owner())
$$;
revoke all on function my_access() from public, anon;
grant execute on function my_access() to authenticated;

-- Il portale la chiama quando si apre (e ogni tanto mentre è aperto): segna l'accesso,
-- oppure, se la prova è ferma da troppo, la sospende davvero e NON aggiorna l'ultimo accesso.
create or replace function access_touch() returns json language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if me is null then return null; end if;
  update account_access a set suspended_at = now(), suspended_reason = 'auto', updated_at = now()
   where a.user_id in (me, family_owner()) and a.suspended_at is null and access_is_suspended(a)
     and not exists (select 1 from app_admin where user_id = me);
  insert into account_access (user_id, last_seen) values (me, now())
  on conflict (user_id) do update set last_seen = now()
   where account_access.suspended_at is null;
  return my_access();
end $$;
revoke all on function access_touch() from public, anon;
grant execute on function access_touch() to authenticated;

-- ---------- 2. Pannello admin ----------
create or replace function is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from app_admin where user_id = auth.uid())
$$;
revoke all on function is_admin() from public, anon;
grant execute on function is_admin() to authenticated;

-- Tutti gli account con stato e utilizzo (l'utilizzo è quello dei profili della famiglia di cui l'account è titolare).
create or replace function admin_users() returns json language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'non autorizzato'; end if;
  return coalesce((select json_agg(r order by r.created_at desc) from (
    select u.id, u.email, u.created_at, u.last_sign_in_at, u.invited_at, u.email_confirmed_at,
           a.trial, a.suspended_at, a.note,
           coalesce(access_is_suspended(a), false) as suspended,
           case when a.suspended_at is not null then a.suspended_reason
                when access_is_suspended(a) then 'auto' end as reason,
           greatest(a.last_seen, u.last_sign_in_at) as last_seen,
           case when a.trial and not access_is_suspended(a)
                then coalesce(a.last_seen, a.created_at) + make_interval(days => trial_idle_days()) end as trial_until,
           exists (select 1 from app_admin x where x.user_id = u.id) as admin,
           p.kind, coalesce(p.subscribed, false) as full_access,
           (select coalesce(json_agg(distinct s.course), '[]') from subscription s
             where s.user_id = u.id and s.status in ('on_trial','active','past_due','cancelled')
               and (s.ends_at is null or s.ends_at > now())) as courses,
           (select ou.email from family_member m join auth.users ou on ou.id = m.owner where m.member = u.id) as family_of,
           (select count(*) from family_member m where m.owner = u.id) as family_members,
           (select count(*) from learner l where l.owner = u.id) as learners,
           e.minutes, e.minutes7, e.pages, e.words, e.events, e.last_event
    from auth.users u
    left join account_access a on a.user_id = u.id
    left join account_profile p on p.user_id = u.id
    left join lateral (
      select coalesce(round(sum((ev.result->>'s')::numeric) filter (where ev.type = 'tempo') / 60), 0) as minutes,
             coalesce(round(sum((ev.result->>'s')::numeric) filter (where ev.type = 'tempo' and ev.at > now() - interval '7 days') / 60), 0) as minutes7,
             count(*) filter (where ev.type = 'page_view') as pages,
             count(distinct ev.item) filter (where ev.type = 'card_flip') as words,
             count(*) filter (where ev.type <> 'tempo') as events,
             max(ev.at) as last_event
      from event ev join learner l on l.id = ev.learner
      where l.owner = u.id
    ) e on true
  ) r), '[]'::json);
end $$;
revoke all on function admin_users() from public, anon;
grant execute on function admin_users() to authenticated;

-- Azioni dell'admin su un account: sospendi, riattiva, prova sì/no, nota.
create or replace function admin_set_access(p_user uuid, p_action text, p_note text default null)
returns json language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'non autorizzato'; end if;
  if not exists (select 1 from auth.users where id = p_user) then raise exception 'account inesistente'; end if;
  if p_action = 'suspend' and exists (select 1 from app_admin where user_id = p_user) then
    raise exception 'un amministratore non si può sospendere';
  end if;
  insert into account_access (user_id) values (p_user) on conflict (user_id) do nothing;
  if p_action = 'suspend' then
    update account_access set suspended_at = now(), suspended_reason = 'manuale', updated_at = now() where user_id = p_user;
  elsif p_action = 'reactivate' then
    -- riparte da oggi: una prova riattivata ha di nuovo 7 giorni
    update account_access set suspended_at = null, suspended_reason = null, last_seen = now(), updated_at = now() where user_id = p_user;
  elsif p_action = 'trial_on' then
    update account_access set trial = true, last_seen = now(), updated_at = now() where user_id = p_user;
  elsif p_action = 'trial_off' then
    update account_access set trial = false, updated_at = now() where user_id = p_user;
  elsif p_action = 'note' then
    update account_access set note = left(p_note, 500), updated_at = now() where user_id = p_user;
  else
    raise exception 'azione sconosciuta';
  end if;
  return (select row_to_json(a) from account_access a where user_id = p_user);
end $$;
revoke all on function admin_set_access(uuid, text, text) from public, anon;
grant execute on function admin_set_access(uuid, text, text) to authenticated;

-- Lista d'attesa nel pannello (solo admin), con il segno di chi ha già un account.
create or replace function admin_waitlist() returns json language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'non autorizzato'; end if;
  return coalesce((select json_agg(w order by w.created_at) from (
    select wl.id, wl.email, wl.interest, wl.pair, wl.who, wl.lang, wl.created_at, wl.note,
           exists (select 1 from auth.users u where lower(u.email) = lower(wl.email)) as has_account
    from waitlist wl where wl.unsubscribed_at is null
  ) w), '[]'::json);
end $$;
revoke all on function admin_waitlist() from public, anon;
grant execute on function admin_waitlist() to authenticated;
