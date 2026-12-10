-- X7 · schema del database (Postgres / Supabase), versione 0.1
-- Contenuti neutri rispetto alla lingua + libri + persone + registro dei progressi.
-- Le tabelle dei contenuti si riempiono dagli script in tools/ a partire da content/.

-- ========== Contenuti ==========
create table language (
  code text primary key,                -- 'it', 'ru', 'uk', 'en'…
  name text not null,
  script text not null                  -- 'latin', 'cyrillic'…
);

create table character (
  id text primary key,                  -- 'dario', 'kalyna'…, 'narratore'
  name text not null,
  themes text[] not null default '{}'   -- campi semantici che presenta
);

create table concept (
  code text primary key,                -- 'C-101' neutro rispetto alla lingua
  semantic_field text,
  kind text check (kind in ('object','action','quality','function_word','phrase')),
  image text,                           -- disegno condiviso tra le lingue
  presenter text references character(id),
  origin text not null default 'book' check (origin in ('book','extra')),
  level text default 'A0'
);

create table lexeme (
  id bigint generated always as identity primary key,
  concept text not null references concept(code),
  lang text not null references language(code),
  lemma text not null,                  -- forma base senza accento
  stressed text,                        -- forma con accento: 'ры́ба'
  translit text,                        -- trascrizione per lettori italiani
  gender text check (gender in ('m','f','n','pl')),
  unique (concept, lang, lemma)
);

create table lexeme_form (
  id bigint generated always as identity primary key,
  lexeme bigint not null references lexeme(id) on delete cascade,
  tag text not null,                    -- 'sg','pl','m','f','n','inf','1sg','2sg'…
  text text not null,
  translit text
);

create table relation (
  a text not null references concept(code),
  b text not null references concept(code),
  type text not null check (type in ('synonym','antonym','analogy','function','part_of','same_root','sounds_like','gender_pair')),
  lang text references language(code),  -- null = vale per tutte le lingue
  primary key (a, b, type)
);

create table grammar_point (
  code text primary key,                -- 'G-001'
  title_it text not null
);

create table letter (
  lang text references language(code),
  upper text, lower text, cursive_svg text,
  name text, sound text,
  grp text check (grp in ('same','false_friend','new','sign')),
  example_concept text references concept(code),
  intro_volume int,
  primary key (lang, upper)
);

-- ========== Libri ==========
create table volume (
  id bigint generated always as identity primary key,
  series text not null,                 -- 'isola'
  number int not null,
  pair text not null,                   -- 'it-ru'
  title text,
  unique (series, number, pair)
);

create table spread (
  id bigint generated always as identity primary key,
  volume bigint not null references volume(id) on delete cascade,
  slug text not null,                   -- '08' = pagine 8–9, usato nel QR
  page_left int not null,
  unique (volume, slug)
);

create table line (
  id bigint generated always as identity primary key,
  spread bigint not null references spread(id) on delete cascade,
  n int not null,
  speaker text references character(id),
  is_refrain boolean not null default false,
  target text not null,                 -- russo con accenti
  translit text,
  source text                           -- italiano
);

create table line_lexeme (
  line bigint references line(id) on delete cascade,
  lexeme bigint references lexeme(id) on delete cascade,
  primary key (line, lexeme)
);

create table recording (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('line','form','example','letter','word_it')),
  ref_id bigint,                        -- id della riga, forma, lettera…
  lang text references language(code),
  voice text references character(id),
  speed text not null default 'normal' check (speed in ('normal','slow')),
  provider text,                        -- 'elevenlabs', 'azure'
  file text not null,                   -- percorso nello storage audio
  reviewed_by_native boolean not null default false
);

-- ========== Persone ==========
-- account = utente di Supabase Auth (auth.users). Il bambino non ha mai un account.
create table account_profile (
  user_id uuid primary key references auth.users(id) on delete cascade,
  kind text not null check (kind in ('family','school','adult')),
  subscribed boolean not null default false,   -- nel test si imposta a mano
  created_at timestamptz not null default now()
);

create table learner (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users(id) on delete cascade,
  nickname text not null,
  age_band text check (age_band in ('2-3','4-5','6-8','9+','adult')),
  mode text not null default 'child' check (mode in ('child','adult')),
  source_lang text not null default 'it' references language(code),
  target_lang text not null default 'ru' references language(code),
  avatar text references character(id),
  voice_mode text not null default 'presenter' check (voice_mode in ('presenter','favorite')),
  favorite_voice text references character(id),
  voice_recording_allowed boolean not null default false,  -- per i bambini lo attiva il genitore
  created_at timestamptz not null default now()
);

-- ========== Progressi ==========
create table event (
  id bigint generated always as identity primary key,
  learner uuid not null references learner(id) on delete cascade,
  at timestamptz not null default now(),
  type text not null,                   -- 'page_listen','card_flip','review_answer','game_answer','pron_attempt'…
  item text,                            -- 'C-101', 'v1/08', 'letter:ы'…
  result jsonb                          -- esito, punteggi normalizzati 0–100, servizio usato
);
create index event_learner_at on event (learner, at);

create table item_state (
  learner uuid references learner(id) on delete cascade,
  item text not null,
  box int not null default 1,           -- scatola Leitner 1–5
  due date not null default current_date,
  seen int not null default 0,
  correct int not null default 0,
  primary key (learner, item)
);

-- ========== Sicurezza: ogni adulto vede solo i propri dati ==========
alter table account_profile enable row level security;
alter table learner enable row level security;
alter table event enable row level security;
alter table item_state enable row level security;

create policy own_profile_read on account_profile for select using (user_id = auth.uid());
-- l'utente crea il proprio profilo ma non può attivarsi l'abbonamento da solo
create policy own_profile_insert on account_profile for insert with check (user_id = auth.uid() and subscribed = false);
create policy own_learners on learner for all using (owner = auth.uid()) with check (owner = auth.uid());
create policy own_events on event for all
  using (exists (select 1 from learner l where l.id = event.learner and l.owner = auth.uid()))
  with check (exists (select 1 from learner l where l.id = event.learner and l.owner = auth.uid()));
create policy own_state on item_state for all
  using (exists (select 1 from learner l where l.id = item_state.learner and l.owner = auth.uid()))
  with check (exists (select 1 from learner l where l.id = item_state.learner and l.owner = auth.uid()));

-- Contenuti: leggibili da tutti, scrivibili solo dagli script (chiave di servizio).
do $$
declare t text;
begin
  foreach t in array array['language','character','concept','lexeme','lexeme_form','relation','grammar_point','letter','volume','spread','line','line_lexeme','recording']
  loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy read_all on %I for select using (true)', t);
  end loop;
end $$;

-- Accesso via API (il progetto non espone automaticamente le nuove tabelle).
grant usage on schema public to anon, authenticated;
grant select on language, character, concept, lexeme, lexeme_form, relation, grammar_point, letter,
  volume, spread, line, line_lexeme, recording to anon, authenticated;
grant select, insert on account_profile to authenticated;
grant select, insert, update, delete on learner, event, item_state to authenticated;

-- ========== Dati di base ==========
insert into language (code, name, script) values
  ('it','Italiano','latin'), ('ru','Русский','cyrillic'), ('en','English','latin');
insert into character (id, name, themes) values
  ('narratore','Narratore','{}'), ('tutti','Tutti','{}'), ('amici','Gli amici','{}'),
  ('dario','Dario','{mare}'), ('kalyna','Kalyna','{famiglia,casa,feste}'),
  ('milo','Milo','{freddo,viaggi,animali}'), ('fleur','Fleur','{natura,colori}'),
  ('tomas','Tomás','{sport,corpo}'), ('romy','Romy','{numeri,spazio,tempo,macchine}'),
  ('esmee','Esmee','{musica,suoni,emozioni}'), ('lup','Lup','{prime parole,alfabeto}');
