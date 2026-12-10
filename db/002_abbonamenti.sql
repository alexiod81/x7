-- X7: abbonamenti Lemon Squeezy. Da eseguire una volta nel SQL editor di Supabase.
alter table account_profile
  add column if not exists sub_status text,
  add column if not exists sub_renews_at timestamptz,
  add column if not exists sub_ends_at timestamptz,
  add column if not exists sub_portal_url text,
  add column if not exists sub_id text;
-- l'utente legge il proprio stato; scrive solo il webhook (chiave segreta, salta RLS)
grant select on account_profile to authenticated;
