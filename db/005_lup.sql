-- Paroloop · «Chiedi a Lup»: contatore dei messaggi al giorno (eseguire una volta nell'editor SQL di Supabase)
-- Non si salva il testo delle domande né delle risposte: solo quante domande ha fatto ogni account ogni giorno.
-- Le funzioni le chiama SOLO il Worker con la chiave segreta (service_role): gli utenti non possono toccare il contatore.
create table if not exists lup_uso (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null default (now() at time zone 'Europe/Rome')::date,
  course text not null default 'ru' check (course in ('ru', 'en')),
  n int not null default 0,
  primary key (user_id, day, course)
);
create index if not exists lup_uso_day on lup_uso (day);
alter table lup_uso enable row level security;
-- ogni utente può LEGGERE solo le sue righe (per mostrare «domande rimaste»); scrivere no
drop policy if exists lup_uso_select on lup_uso;
create policy lup_uso_select on lup_uso for select to authenticated using (user_id = auth.uid());
grant select on lup_uso to authenticated;
grant all on lup_uso to service_role;

-- +1 se l'account è sotto p_max e tutto il portale è sotto p_all (tetto di spesa giornaliero)
create or replace function lup_prendi(p_user uuid, p_course text, p_max int, p_all int)
returns json language plpgsql security definer set search_path = public as $$
declare today date := (now() at time zone 'Europe/Rome')::date; mine int;
begin
  if (select coalesce(sum(n), 0) from lup_uso where day = today) >= p_all then
    return json_build_object('ok', false, 'why', 'all', 'left', 0);
  end if;
  insert into lup_uso as u (user_id, day, course, n) values (p_user, today, p_course, 1)
    on conflict (user_id, day, course) do update set n = u.n + 1 where u.n < p_max
    returning n into mine;
  if mine is null then
    return json_build_object('ok', false, 'why', 'user', 'left', 0);
  end if;
  return json_build_object('ok', true, 'left', greatest(p_max - mine, 0));
end $$;

-- -1 quando la risposta non è arrivata (errore del fornitore): la domanda non conta
create or replace function lup_rendi(p_user uuid, p_course text)
returns void language sql security definer set search_path = public as $$
  update lup_uso set n = n - 1
  where user_id = p_user and course = p_course and day = (now() at time zone 'Europe/Rome')::date and n > 0;
$$;

revoke all on function lup_prendi(uuid, text, int, int) from public, anon, authenticated;
revoke all on function lup_rendi(uuid, text) from public, anon, authenticated;
grant execute on function lup_prendi(uuid, text, int, int) to service_role;
grant execute on function lup_rendi(uuid, text) to service_role;

-- per alessio: domande a Lup negli ultimi 30 giorni
--   select day, course, count(*) as utenti, sum(n) as domande from lup_uso where day > now() - interval '30 days' group by 1, 2 order by 1 desc;
