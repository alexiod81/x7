-- Paroloop · Test finale A1 anche per i corsi di italiano (/ru-it, /en-it). Eseguire una volta nell'editor SQL di Supabase, dopo 007_test_a1.sql.
-- Corsi del test: ru = russo per italiani, en = inglese per italiani, itru = italiano per chi parla russo, iten = italiano per chi parla inglese.
-- Così in una famiglia mista il test di russo e quello di italiano restano separati anche sullo stesso account.
alter table test_a1_attempt drop constraint if exists test_a1_attempt_course_check;
alter table test_a1_attempt add constraint test_a1_attempt_course_check check (course in ('ru', 'en', 'itru', 'iten'));

create or replace function test_a1_start(p_course text, p_new boolean default false)
returns test_a1_attempt language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); last test_a1_attempt; res test_a1_attempt;
begin
  if me is null then raise exception 'login'; end if;
  if p_course not in ('ru', 'en', 'itru', 'iten') then raise exception 'corso'; end if;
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
