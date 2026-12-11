-- Paroloop: un abbonamento per ogni lingua (alessio 11/12/2026). Da eseguire una volta nel SQL editor di Supabase.
-- Una riga per ogni abbonamento Lemon Squeezy; la scrive solo il webhook del Worker (chiave segreta, salta RLS).
-- account_profile.subscribed resta l'accesso completo dato a mano (prove, alessio).
create table if not exists subscription (
  sub_id text primary key,                       -- id dell'abbonamento in Lemon Squeezy
  user_id uuid not null references auth.users(id) on delete cascade,
  course text not null check (course in ('ru','en')),
  status text,                                   -- on_trial, active, past_due, cancelled, expired, ...
  renews_at timestamptz,
  ends_at timestamptz,
  portal_url text,
  updated_at timestamptz not null default now()
);
create index if not exists subscription_user on subscription (user_id);
alter table subscription enable row level security;
drop policy if exists own_subscription_read on subscription;
create policy own_subscription_read on subscription for select using (user_id = auth.uid());
grant select on subscription to authenticated;

-- eventuali abbonamenti già registrati nel vecchio modo (uno solo, sul profilo) diventano abbonamenti al russo
insert into subscription (sub_id, user_id, course, status, renews_at, ends_at, portal_url)
select sub_id, user_id, 'ru', sub_status, sub_renews_at, sub_ends_at, sub_portal_url
from account_profile where sub_id is not null and sub_id <> ''
on conflict (sub_id) do nothing;
