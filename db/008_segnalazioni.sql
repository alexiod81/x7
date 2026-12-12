-- 008 · «Segnala un errore» in ogni pagina del portale (alessio 12/12/2026)
-- Ogni segnalazione si salva qui E arriva per email (worker/segnala.js, via Brevo).
-- Poi alessio (o Claude, su sua richiesta) le controlla, corregge e risponde a chi le ha mandate:
-- stato aperta → corretta | non_errore | doppione, con la risposta e la data della risposta.
--
-- Da fare UNA volta: incollare questo file nell'editor SQL di Supabase ed eseguirlo,
-- poi la riga «staff» in fondo (con la propria email) per vedere e gestire le segnalazioni da /segnalazioni.
-- Il file si può rieseguire senza danni.

create table if not exists segnalazione (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  -- chi: utente con account (email presa dal database, non dal browser) oppure visitatore anonimo
  user_id uuid references auth.users(id) on delete set null,
  user_email text,
  reply_to text,                     -- dove rispondere: email dell'account o quella lasciata dal visitatore
  learner_id uuid,
  learner_name text,                 -- profilo attivo (es. «Matteo»)
  -- dove: indirizzo completo, posizione leggibile (tappa, domanda, titolo), coppia di lingue, lingua dei menu
  url text not null,
  place text,
  pair text,
  ui_lang text,
  selection text,                    -- testo selezionato nella pagina, se c'era
  message text not null,
  user_agent text,
  client_key text,                   -- impronta (hash) della connessione, solo per il freno anti-spam
  -- gestione
  status text not null default 'aperta' check (status in ('aperta', 'corretta', 'non_errore', 'doppione')),
  note text,                         -- nota interna: cosa è stato corretto, in quale PR
  reply text,                        -- risposta mandata a chi ha segnalato
  replied_at timestamptz,
  updated_at timestamptz not null default now()
);
create index if not exists segnalazione_status_idx on segnalazione (status, created_at desc);
create index if not exists segnalazione_client_idx on segnalazione (client_key, created_at desc);
alter table segnalazione enable row level security;
-- Nessuna policy: nessuno legge o scrive la tabella direttamente. Si passa dalle funzioni qui sotto.
revoke all on segnalazione from anon, authenticated;

-- Chi può vedere e gestire le segnalazioni (alessio).
create table if not exists staff (user_id uuid primary key references auth.users(id) on delete cascade);
alter table staff enable row level security;
revoke all on staff from anon, authenticated;

create or replace function is_staff() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from staff where user_id = auth.uid());
$$;
grant execute on function is_staff() to authenticated;

-- Nuova segnalazione (la chiama il Worker /api/segnala, con la sessione dell'utente se c'è).
create or replace function segnala_invia(
  p_url text, p_place text, p_pair text, p_ui text, p_learner uuid, p_sel text, p_msg text,
  p_contact text default null, p_agent text default null, p_client text default null
) returns json language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  mail text;
  lname text;
  contact text := lower(trim(coalesce(p_contact, '')));
  new_id bigint;
begin
  if coalesce(length(trim(p_msg)), 0) < 3 or length(p_msg) > 2000 then raise exception 'messaggio non valido'; end if;
  if coalesce(length(p_url), 0) < 1 or length(p_url) > 500 then raise exception 'pagina non valida'; end if;
  -- freno anti-spam: 10 all'ora dalla stessa connessione o dallo stesso account, 200 all'ora in tutto
  if (select count(*) from segnalazione where created_at > now() - interval '1 hour'
        and ((p_client is not null and client_key = p_client) or (uid is not null and user_id = uid))) >= 10
     or (select count(*) from segnalazione where created_at > now() - interval '1 hour') >= 200 then
    raise exception 'troppe segnalazioni, riprova più tardi';
  end if;
  if uid is not null then
    select email into mail from auth.users where id = uid;
    if p_learner is not null then
      select nickname into lname from learner where id = p_learner;  -- nome del profilo attivo
    end if;
  end if;
  if contact = '' or length(contact) > 200 or contact !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then contact := null; end if;
  insert into segnalazione (user_id, user_email, reply_to, learner_id, learner_name, url, place, pair, ui_lang, selection, message, user_agent, client_key)
  values (uid, mail, coalesce(contact, mail), case when lname is not null then p_learner end, lname,
          left(p_url, 500), left(p_place, 300),
          case when p_pair in ('it-ru', 'ru-it', 'it-en', 'en-it') then p_pair end,
          case when p_ui in ('it', 'ru', 'en') then p_ui end,
          left(nullif(trim(p_sel), ''), 300), left(trim(p_msg), 2000), left(p_agent, 300), left(p_client, 80))
  returning id into new_id;
  return json_build_object('id', new_id, 'email', mail, 'reply_to', coalesce(contact, mail), 'learner', lname);
end $$;
revoke all on function segnala_invia(text, text, text, text, uuid, text, text, text, text, text) from public;
grant execute on function segnala_invia(text, text, text, text, uuid, text, text, text, text, text) to anon, authenticated;

-- Elenco per lo staff (pagina /segnalazioni).
create or replace function segnalazioni_elenco(p_status text default null)
returns setof segnalazione language sql stable security definer set search_path = public as $$
  select * from segnalazione
  where is_staff() and (p_status is null or status = p_status)
  order by created_at desc limit 500;
$$;
grant execute on function segnalazioni_elenco(text) to authenticated;

-- Aggiornare stato / nota / risposta (staff). Restituisce la riga, così il Worker può mandare la risposta per email.
create or replace function segnala_aggiorna(p_id bigint, p_status text, p_note text default null, p_reply text default null)
returns segnalazione language plpgsql security definer set search_path = public as $$
declare r segnalazione;
begin
  if not is_staff() then raise exception 'solo staff'; end if;
  if p_status not in ('aperta', 'corretta', 'non_errore', 'doppione') then raise exception 'stato non valido'; end if;
  update segnalazione set
    status = p_status,
    note = coalesce(p_note, note),
    reply = coalesce(nullif(trim(p_reply), ''), reply),
    replied_at = case when nullif(trim(p_reply), '') is not null then now() else replied_at end,
    updated_at = now()
  where id = p_id returning * into r;
  if r.id is null then raise exception 'segnalazione non trovata'; end if;
  return r;
end $$;
grant execute on function segnala_aggiorna(bigint, text, text, text) to authenticated;

-- UNA volta, con la tua email (non va nel repository):
--   insert into staff (user_id) select id from auth.users where email = '<la tua email>' on conflict do nothing;
--
-- Per Claude / alessio, nell'editor SQL:
--   select id, created_at, status, url, place, pair, ui_lang, learner_name, reply_to, selection, message from segnalazione where status = 'aperta' order by created_at;
--   update segnalazione set status = 'corretta', note = 'PR #..', updated_at = now() where id = ..;
