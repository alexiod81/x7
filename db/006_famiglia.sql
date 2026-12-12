-- Paroloop - abbonamento Famiglia e famiglie bilingui (alessio 12/12/2026).
-- 1. Ogni profilo dice la sua lingua di casa (it, ru, en) e la lingua che impara: da lì il portale sceglie
--    la direzione del corso (italiano→russo oppure russo→italiano…) e la lingua dei menu.
-- 2. Una famiglia = l'account di chi l'ha creata + gli adulti invitati (es. la mamma russa con la sua email).
--    Tutti vedono gli stessi profili, gli stessi progressi e lo stesso abbonamento.
-- Si può rilanciare: ogni comando controlla se esiste già.

-- ---------- 1. Lingua di casa del profilo ----------
alter table learner add column if not exists home_lang text not null default 'it';
alter table learner add column if not exists knows_orally boolean not null default false;
do $$ begin
  alter table learner add constraint learner_home_lang check (home_lang in ('it','ru','en'));
exception when duplicate_object then null; end $$;

-- ---------- 2. Famiglia ----------
create table if not exists family_member (
  member uuid primary key references auth.users (id) on delete cascade,  -- un adulto sta in una sola famiglia
  owner uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  check (member <> owner)
);
create table if not exists family_invite (
  code text primary key,
  owner uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  used_by uuid references auth.users (id) on delete set null
);
alter table family_member enable row level security;
alter table family_invite enable row level security;

-- L'account che "possiede" la famiglia dell'utente collegato (se non è stato invitato da nessuno: sé stesso).
create or replace function family_owner() returns uuid language sql stable security definer set search_path = public as $$
  select coalesce((select owner from family_member where member = auth.uid()), auth.uid())
$$;
-- Tutti gli adulti della famiglia dell'utente collegato (titolare + invitati).
create or replace function in_my_family(uid uuid) returns boolean language sql stable security definer set search_path = public as $$
  select uid = family_owner() or exists (select 1 from family_member where owner = family_owner() and member = uid)
$$;

-- Profili, progressi e ripasso: di tutta la famiglia.
drop policy if exists own_learners on learner;
drop policy if exists family_learners on learner;
create policy family_learners on learner for all using (owner = family_owner()) with check (owner = family_owner());
drop policy if exists own_events on event;
drop policy if exists family_events on event;
create policy family_events on event for all
  using (exists (select 1 from learner l where l.id = event.learner and l.owner = family_owner()))
  with check (exists (select 1 from learner l where l.id = event.learner and l.owner = family_owner()));
drop policy if exists own_state on item_state;
drop policy if exists family_state on item_state;
create policy family_state on item_state for all
  using (exists (select 1 from learner l where l.id = item_state.learner and l.owner = family_owner()))
  with check (exists (select 1 from learner l where l.id = item_state.learner and l.owner = family_owner()));

-- Abbonamento e tipo di account: li vede tutta la famiglia (anche il Worker, che chiede con la sessione dell'utente).
drop policy if exists own_profile_read on account_profile;
drop policy if exists family_profile_read on account_profile;
create policy family_profile_read on account_profile for select using (in_my_family(user_id));
drop policy if exists own_subscription_read on subscription;
drop policy if exists family_subscription_read on subscription;
create policy family_subscription_read on subscription for select using (in_my_family(user_id));

-- Chi sono io nella famiglia: titolare o invitato, e chi è il titolare.
create or replace function family_info() returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'owner', family_owner(),
    'role', case when family_owner() = auth.uid() then 'owner' else 'member' end,
    'members', coalesce((select json_agg(json_build_object('id', u.id, 'email', u.email) order by m.created_at)
                         from family_member m join auth.users u on u.id = m.member
                         where m.owner = family_owner()), '[]'::json),
    'owner_email', (select email from auth.users where id = family_owner())
  )
$$;

-- Il titolare crea un codice d'invito (valido una volta). Un invitato non può invitare altri.
create or replace function family_invite_create() returns text language plpgsql security definer set search_path = public as $$
declare c text;
begin
  if auth.uid() is null then raise exception 'accesso richiesto'; end if;
  if exists (select 1 from family_member where member = auth.uid()) then raise exception 'solo chi ha creato la famiglia può invitare'; end if;
  if (select count(*) from family_member where owner = auth.uid()) >= 3 then raise exception 'massimo 3 adulti invitati'; end if;
  c := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));
  insert into family_invite (code, owner) values (c, auth.uid());
  return c;
end $$;

-- L'adulto invitato entra nella famiglia con il codice. I suoi eventuali profili restano suoi ma non si vedono più
-- finché è nella famiglia (di solito è un account nuovo, senza profili).
create or replace function family_join(invite text) returns json language plpgsql security definer set search_path = public as $$
declare o uuid;
begin
  if auth.uid() is null then raise exception 'accesso richiesto'; end if;
  select owner into o from family_invite where code = upper(trim(invite)) and used_by is null and created_at > now() - interval '14 days';
  if o is null then raise exception 'codice non valido o scaduto'; end if;
  if o = auth.uid() then raise exception 'questo è il tuo codice: mandalo all''altro adulto'; end if;
  if exists (select 1 from family_member where owner = auth.uid()) then raise exception 'hai già invitato altri adulti nella tua famiglia'; end if;
  insert into family_member (member, owner) values (auth.uid(), o)
    on conflict (member) do update set owner = excluded.owner, created_at = now();
  update family_invite set used_by = auth.uid() where code = upper(trim(invite));
  return family_info();
end $$;

-- Uscire (invitato) o togliere un adulto (titolare).
create or replace function family_leave(who uuid default null) returns json language plpgsql security definer set search_path = public as $$
begin
  if who is null then
    delete from family_member where member = auth.uid();
  else
    delete from family_member where member = who and owner = auth.uid();
  end if;
  return family_info();
end $$;

revoke all on function family_invite_create(), family_join(text), family_leave(uuid), family_info() from public, anon;
grant execute on function family_owner(), in_my_family(uuid), family_info(), family_invite_create(), family_join(text), family_leave(uuid) to authenticated;
