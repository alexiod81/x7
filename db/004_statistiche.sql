-- (eseguire DOPO db/003_corsi.sql)
-- Paroloop · statistiche per alessio (pagina /numeri)
-- 1) visite anonime: chiunque può solo AGGIUNGERE righe, nessuno può leggerle tranne la funzione admin_stats
create table if not exists visit (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  path text not null check (length(path) <= 80),
  via text not null default 'web' check (via in ('qr', 'web')),
  visitor text check (length(visitor) <= 40)
);
create index if not exists visit_at on visit (at);
alter table visit enable row level security;
drop policy if exists visit_insert on visit;
create policy visit_insert on visit for insert to anon, authenticated with check (true);
grant insert on visit to anon, authenticated;

-- 2) chi può vedere i numeri (nessuna regola RLS = nessuno legge da fuori)
create table if not exists app_admin (user_id uuid primary key references auth.users (id) on delete cascade);
alter table app_admin enable row level security;
-- aggiungere l'account di alessio a mano nell'editor SQL (non nel repo):
--   insert into app_admin select id from auth.users where email = '<email di alessio>';

-- 3) i numeri, solo per gli admin
create or replace function admin_stats(days int default 30)
returns json language plpgsql security definer set search_path = public as $$
declare since timestamptz := now() - make_interval(days => days);
begin
  if not exists (select 1 from app_admin where user_id = auth.uid()) then
    raise exception 'non autorizzato';
  end if;
  return json_build_object(
    'days', days,
    'visits', (select count(*) from visit where at >= since),
    'visitors', (select count(distinct visitor) from visit where at >= since),
    'qr_scans', (select count(*) from visit where at >= since and via = 'qr'),
    'qr_visitors', (select count(distinct visitor) from visit where at >= since and via = 'qr'),
    'accounts', (select count(*) from auth.users),
    'accounts_new', (select count(*) from auth.users where created_at >= since),
    'learners', (select count(*) from learner),
    -- abbonati paganti per corso (db/003_corsi.sql); manual = accesso completo dato a mano
    'subscribers', (select count(distinct user_id) from subscription
        where status in ('on_trial','active','past_due','cancelled') and (ends_at is null or ends_at > now())),
    'subs_ru', (select count(distinct user_id) from subscription where course = 'ru'
        and status in ('on_trial','active','past_due','cancelled') and (ends_at is null or ends_at > now())),
    'subs_en', (select count(distinct user_id) from subscription where course = 'en'
        and status in ('on_trial','active','past_due','cancelled') and (ends_at is null or ends_at > now())),
    'manual', (select count(*) from account_profile where subscribed),
    'by_day', (select coalesce(json_agg(d order by d.day), '[]') from (
        select date_trunc('day', at)::date as day, count(*) as visits, count(*) filter (where via = 'qr') as qr,
               count(distinct visitor) as visitors
        from visit where at >= since group by 1) d),
    'top_pages', (select coalesce(json_agg(p), '[]') from (
        select path, count(*) as n from visit where at >= since group by path order by n desc limit 15) p),
    'qr_pages', (select coalesce(json_agg(p), '[]') from (
        select path, count(*) as n from visit where at >= since and via = 'qr' group by path order by n desc limit 15) p),
    'events', (select coalesce(json_agg(e), '[]') from (
        select type, count(*) as n from event where at >= since group by type order by n desc) e)
  );
end $$;
revoke all on function admin_stats(int) from public, anon;
grant execute on function admin_stats(int) to authenticated;
