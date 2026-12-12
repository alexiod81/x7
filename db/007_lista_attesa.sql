-- 007 · Accesso privato + lista d'attesa (alessio 12/12/2026)
-- Finché non arrivano i primi clienti entra solo l'account di prova di alessio.
-- Gli altri si iscrivono alla lista d'attesa: prova omaggio oppure sconto 50% sul primo abbonamento early-bird.
--
-- Da fare UNA volta, a mano, nella dashboard di Supabase (non si fa da SQL):
--   Authentication → Sign In / Providers → «Allow new users to sign up» = OFF
--   Così nessuno può più creare un account dal portale; il link d'accesso arriva solo a chi ha già un account.
--   Per dare una prova omaggio: Authentication → Users → Add user → «Send invitation» con l'email della persona,
--   poi (se deve vedere tutto) update account_profile set subscribed = true where user_id = '<id>'.
--
-- Questo file si può rieseguire senza danni.

create table if not exists waitlist (
  id bigint generated always as identity primary key,
  email text not null,
  interest text not null check (interest in ('prova', 'sconto')),   -- prova omaggio | sconto 50% early-bird
  pair text check (pair in ('it-en', 'it-ru', 'ru-it', 'en-it', 'altro')),
  who text check (who in ('famiglia', 'adulto', 'scuola')),
  lang text check (lang in ('it', 'ru', 'en')),                      -- lingua in cui scrivergli
  source text,                                                       -- pagina da cui si è iscritto (sito/portale)
  consent_text text not null,                                        -- testo del consenso mostrato, salvato com'era
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unsubscribed_at timestamptz,
  note text                                                          -- per alessio: «prova data il …», «codice sconto inviato»
);
create unique index if not exists waitlist_email_idx on waitlist (lower(email));
alter table waitlist enable row level security;
-- Nessuna policy: dal sito e dal portale nessuno può leggere o cambiare la lista. Si scrive solo con la funzione qui sotto.
revoke all on waitlist from anon, authenticated;

create or replace function waitlist_join(
  p_email text, p_interest text, p_pair text default null, p_who text default null,
  p_lang text default 'it', p_source text default null, p_consent text default null
) returns json language plpgsql security definer set search_path = public as $$
declare e text := lower(trim(coalesce(p_email, '')));
begin
  if length(e) > 200 or e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'email non valida';
  end if;
  if p_interest not in ('prova', 'sconto') then raise exception 'scelta non valida'; end if;
  if coalesce(length(trim(p_consent)), 0) < 20 then raise exception 'consenso mancante'; end if;
  -- freno anti-spam: oltre 300 iscrizioni nuove in un'ora la lista si ferma
  if (select count(*) from waitlist where created_at > now() - interval '1 hour') > 300 then
    raise exception 'troppe richieste, riprova più tardi';
  end if;
  insert into waitlist (email, interest, pair, who, lang, source, consent_text)
  values (e, p_interest,
          case when p_pair in ('it-en', 'it-ru', 'ru-it', 'en-it', 'altro') then p_pair end,
          case when p_who in ('famiglia', 'adulto', 'scuola') then p_who end,
          case when p_lang in ('it', 'ru', 'en') then p_lang else 'it' end,
          left(p_source, 120), left(p_consent, 1000))
  on conflict (lower(email)) do update
    set interest = excluded.interest, pair = coalesce(excluded.pair, waitlist.pair),
        who = coalesce(excluded.who, waitlist.who), lang = excluded.lang, source = excluded.source,
        consent_text = excluded.consent_text, consent_at = now(), updated_at = now(), unsubscribed_at = null;
  return json_build_object('ok', true);
end $$;
revoke all on function waitlist_join(text, text, text, text, text, text, text) from public;
grant execute on function waitlist_join(text, text, text, text, text, text, text) to anon, authenticated;

-- Per alessio, nell'editor SQL:
--   select email, interest, pair, who, lang, source, created_at from waitlist where unsubscribed_at is null order by created_at;
-- Cancellazione su richiesta (GDPR):  delete from waitlist where lower(email) = lower('<email>');
-- Chi ha un account oggi (deve restare solo il tuo):  select email, created_at, last_sign_in_at from auth.users order by created_at;
