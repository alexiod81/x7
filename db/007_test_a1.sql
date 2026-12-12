-- Paroloop · Test finale A1: un test al mese per account e per corso (alessio 12/12/2026). Eseguire una volta nell'editor SQL di Supabase.
-- Il tentativo parte quando si preme «Inizia»: da quel momento 30 giorni per fare le 5 parti, una volta ciascuna;
-- il test dopo si può iniziare 30 giorni dopo l'inizio del precedente. Gli admin (app_admin) possono ricominciare quando vogliono.
-- n = numero del tentativo (1, 2, 3…): serve a non ripetere le stesse domande nei mesi successivi.
create table if not exists test_a1_attempt (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  course text not null check (course in ('ru', 'en')),
  n int not null default 1,
  seed int not null,
  started_at timestamptz not null default now(),
  results jsonb not null default '{}'::jsonb
);
create index if not exists test_a1_attempt_user on test_a1_attempt (user_id, course, started_at desc);
alter table test_a1_attempt enable row level security;
-- ognuno LEGGE solo i suoi tentativi; si scrive solo con le funzioni qui sotto
drop policy if exists test_a1_select on test_a1_attempt;
create policy test_a1_select on test_a1_attempt for select to authenticated using (user_id = auth.uid());
grant select on test_a1_attempt to authenticated;
grant all on test_a1_attempt to service_role;

-- Inizia un test: se ce n'è uno degli ultimi 30 giorni restituisce quello (p_new = true: nuovo test, solo admin).
create or replace function test_a1_start(p_course text, p_new boolean default false)
returns test_a1_attempt language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); last test_a1_attempt; res test_a1_attempt;
begin
  if me is null then raise exception 'login'; end if;
  if p_course not in ('ru', 'en') then raise exception 'corso'; end if;
  select * into last from test_a1_attempt where user_id = me and course = p_course order by started_at desc limit 1;
  if last.id is not null and last.started_at > now() - interval '30 days'
     and not (p_new and exists (select 1 from app_admin where user_id = me)) then
    return last;
  end if;
  insert into test_a1_attempt (user_id, course, n, seed)
    values (me, p_course, coalesce(last.n, 0) + 1, floor(random() * 2147483647)::int)
    returning * into res;
  return res;
end $$;

-- Salva il risultato di una parte: una volta sola per tentativo, entro i 30 giorni.
create or replace function test_a1_save(p_id uuid, p_part text, p_result jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if p_part not in ('lessico', 'lettura', 'ascolto', 'scrittura', 'parlato') then return false; end if;
  update test_a1_attempt set results = results || jsonb_build_object(p_part, p_result)
    where id = p_id and user_id = auth.uid() and not (results ? p_part) and started_at > now() - interval '30 days';
  return found;
end $$;

revoke all on function test_a1_start(text, boolean) from public;
revoke all on function test_a1_save(uuid, text, jsonb) from public;
grant execute on function test_a1_start(text, boolean) to authenticated;
grant execute on function test_a1_save(uuid, text, jsonb) to authenticated;
