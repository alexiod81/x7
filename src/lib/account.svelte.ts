import { supabase, type Session } from '#lib/supabase';

/** Lingue dell'interfaccia e lingue di casa (alessio 12/12/2026: famiglie miste). */
export type Lang = 'it' | 'ru' | 'en';
export type Learner = {
	id: string;
	nickname: string;
	age_band: string | null;
	mode: 'child' | 'adult';
	avatar: string | null;
	/** lingua di casa (menu e spiegazioni) e lingua che impara; prima della migrazione 006 mancano */
	home_lang?: Lang;
	target_lang?: Lang;
	source_lang?: Lang;
	knows_orally?: boolean;
};

export type AccountProfile = {
	kind: 'family' | 'school' | 'adult';
	subscribed: boolean;
	sub_status?: string | null;
	sub_renews_at?: string | null;
	sub_ends_at?: string | null;
	sub_portal_url?: string | null;
};

import { PAIRS, getPair, pairFor, pairOfPath, type PairId, type SubKey } from '#lib/pairs';
/** Abbonamento = una COPPIA di lingue senza verso (alessio 12/12/2026: Famiglia, vale nei due sensi).
 *  'ru' = italiano–russo, 'en' = italiano–inglese (colonna subscription.course). */
export type Course = SubKey;
/** Corso = coppia con il verso «parlo → imparo»: it-ru, ru-it, it-en, en-it (src/lib/pairs.ts). */
export type Track = PairId;
/** La chiave d'abbonamento di un corso (accetta anche la chiave stessa). */
export const pairOf = (t: Track | Course): Course => (t === 'ru' || t === 'en' ? t : getPair(t)!.sub);
/** Lingua dei menu e delle spiegazioni dentro un corso: la lingua che si parla. */
export const uiOf = (t: Track): Lang => getPair(t)!.from;
const NAME: Record<PairId, Record<Lang, string>> = {
	'it-ru': { it: 'Russo', ru: 'Русский (для итальянцев)', en: 'Russian (for Italian speakers)' },
	'ru-it': { it: 'Italiano per chi parla russo', ru: 'Итальянский', en: 'Italian (for Russian speakers)' },
	'it-en': { it: 'Inglese', ru: 'Английский (для итальянцев)', en: 'English (for Italian speakers)' },
	'en-it': { it: 'Italiano per chi parla inglese', ru: 'Итальянский (для англоговорящих)', en: 'Italian' }
};
const FLAG = { it: '🇮🇹', ru: '🇷🇺', en: '🇬🇧' } as const;
export const TRACKS: { id: Track; flag: string; ui: Lang; home: string; name: Record<Lang, string> }[] = PAIRS.map((p) => ({
	id: p.id, flag: `${FLAG[p.from]}→${FLAG[p.to]}`, ui: p.from, home: p.home, name: NAME[p.id]
}));
/** Coppie in vendita (pagina abbonamento): ognuna con i suoi due corsi. */
export const COURSES: { id: Course; flag: string; name: string; home: string; tracks: Track[] }[] = [
	{ id: 'ru', flag: '🇷🇺🇮🇹', name: 'Russo', home: '/it-ru', tracks: ['it-ru', 'ru-it'] },
	{ id: 'en', flag: '🇬🇧🇮🇹', name: 'Inglese', home: '/it-en', tracks: ['it-en', 'en-it'] }
];
/** Il corso di una pagina dall'indirizzo (/ru-it/… → ru-it); pagine comuni → it-ru (vecchio comportamento). */
export function trackOf(path: string): Track {
	return pairOfPath(path)?.id ?? 'it-ru';
}
/** La coppia (abbonamento) di una pagina. */
export const courseOf = (path: string): Course => pairOf(trackOf(path));
export type Subscription = { sub_id: string; course: Course; status: string; renews_at: string | null; ends_at: string | null; portal_url: string | null };
/** Famiglia: titolare + adulti invitati (db/006_famiglia.sql). */
export type Family = { owner: string; role: 'owner' | 'member'; members: { id: string; email: string }[]; owner_email?: string };
/** Stato dell'account (db/009): prova attiva = accesso completo; sospeso = niente portale finché l'admin non riattiva. */
export type Access = { trial: boolean; suspended: boolean; reason: 'auto' | 'manuale' | null; trial_until: string | null };
const ACTIVE_SUB = new Set(['on_trial', 'active', 'past_due', 'cancelled']);

const ACTIVE_KEY = 'x7.activeLearner';

export const account = $state<{
	ready: boolean;
	session: Session | null;
	profile: AccountProfile | null;
	learners: Learner[];
	activeId: string | null;
	subs: Subscription[];
	courses: Course[];
	family: Family | null;
	access: Access | null;
}>({ ready: false, session: null, profile: null, learners: [], activeId: null, subs: [], courses: [], family: null, access: null });

/** Abbonato a quella coppia (o al corso di quella coppia)? subscribed = accesso completo dato a mano, per prove e per alessio.
 *  L'abbonamento Famiglia vale nei due sensi: italiano→russo e russo→italiano. */
export function hasCourse(c: Course | Track): boolean {
	const p = pairOf(c);
	if (account.access?.suspended) return false;
	return !!account.access?.trial || !!account.profile?.subscribed || account.courses.includes(p);
}
/** Id dell'account titolare della famiglia (i profili sono suoi). */
export const familyOwner = () => account.family?.owner ?? account.session?.user.id ?? null;

export function activeLearner(): Learner | null {
	return account.learners.find((l) => l.id === account.activeId) ?? null;
}

export async function initAccount() {
	if (!supabase) {
		account.ready = true;
		return;
	}
	const { data } = await supabase.auth.getSession();
	account.session = data.session;
	supabase.auth.onAuthStateChange((_e, session) => {
		account.session = session;
		void loadAccount();
	});
	await loadAccount();
	account.ready = true;
}

export async function loadAccount() {
	if (!supabase || !account.session) {
		account.profile = null;
		account.learners = [];
		account.subs = [];
		account.courses = [];
		account.family = null;
		account.access = null;
		return;
	}
	await touchAccess();
	if (account.access?.suspended) return;
	// famiglia (se la migrazione 006 non c'è ancora, la famiglia è solo questo account)
	const fam = await supabase.rpc('family_info');
	const family: Family = fam.error || !fam.data ? { owner: account.session.user.id, role: 'owner', members: [] } : (fam.data as Family);
	const [{ data: prof }, { data: learners }, { data: subs }] = await Promise.all([
		supabase.from('account_profile').select('*').eq('user_id', family.owner).maybeSingle(),
		supabase.from('learner').select('*').order('created_at'),
		supabase.from('subscription').select('sub_id, course, status, renews_at, ends_at, portal_url')
	]);
	account.family = family;
	const profile = (prof as AccountProfile) ?? null;
	account.subs = (subs as Subscription[] | null) ?? [];
	const now = Date.now();
	account.courses = [...new Set(account.subs.filter((x) => ACTIVE_SUB.has(x.status) && (!x.ends_at || Date.parse(x.ends_at) > now)).map((x) => x.course))];
	// abbonati al russo: prima carichiamo le parole riservate, poi mostriamo il profilo (così le carte si sbloccano già complete)
	if ((profile?.subscribed || account.access?.trial || account.courses.includes('ru')) && account.session) {
		const { loadExtra } = await import('#lib/content');
		await loadExtra(account.session.access_token);
	}
	account.profile = profile;
	account.learners = ((learners as Learner[]) ?? []).map((l) => ({ ...l, home_lang: (l.home_lang ?? 'it') as Lang }));
	const saved = localStorage.getItem(ACTIVE_KEY);
	account.activeId = account.learners.some((l) => l.id === saved) ? saved : (account.learners[0]?.id ?? null);
}

/** Segna l'accesso di oggi e legge lo stato dell'account (una prova ferma da 7 giorni qui diventa sospesa).
 *  Se la migrazione 009 non c'è ancora, nessuno risulta sospeso. */
export async function touchAccess() {
	if (!supabase || !account.session) return;
	const was = account.access?.suspended;
	const { data, error } = await supabase.rpc('access_touch');
	if (error || !data) return;
	account.access = data as Access;
	if (was && !account.access.suspended) void loadAccount(); // riattivato mentre la pagina era aperta
}

/** Admin? (tabella app_admin, db/009) */
export async function isAdmin(): Promise<boolean> {
	if (!supabase || !account.session) return false;
	const { data, error } = await supabase.rpc('is_admin');
	return !error && data === true;
}

export function setActive(id: string) {
	account.activeId = id;
	localStorage.setItem(ACTIVE_KEY, id);
}

export async function sendMagicLink(email: string, create = true) {
	if (!supabase) throw new Error('Accesso non ancora configurato');
	const { error } = await supabase.auth.signInWithOtp({
		email,
		// account gratuito riaperto (alessio 13/12/2026): chi non ha un account se lo crea con lo stesso link
		options: { emailRedirectTo: `${location.origin}/profili`, shouldCreateUser: create }
	});
	if (error) throw error;
}

export async function signOut() {
	await supabase?.auth.signOut();
	localStorage.removeItem(ACTIVE_KEY);
	account.activeId = null;
}

export async function createProfile(kind: AccountProfile['kind']) {
	if (!supabase || !account.session) return;
	const { error } = await supabase
		.from('account_profile')
		.insert({ user_id: account.session.user.id, kind });
	if (error) throw error;
	await loadAccount();
}

export async function addLearner(l: Omit<Learner, 'id'>) {
	if (!supabase || !account.session) return;
	let { data, error } = await supabase.from('learner').insert({ ...l, owner: familyOwner() }).select('id').single();
	if (error && isMissingColumn(error)) ({ data, error } = await supabase.from('learner').insert({ ...base(l), owner: familyOwner() }).select('id').single());
	if (error) throw error;
	await loadAccount();
	if (data) setActive(data.id);
}

/** Prima che giri db/006 le colonne nuove non ci sono: si salva il profilo senza (lingua di casa = italiano). */
const isMissingColumn = (e: { code?: string; message?: string }) => e.code === 'PGRST204' || e.code === '42703' || /column/i.test(e.message ?? '');
function base<T extends Partial<Learner>>(l: T) {
	const { home_lang: _h, knows_orally: _k, ...rest } = l;
	return rest;
}

/** Cambia lingua di casa / lingua da imparare di un profilo. */
export async function updateLearner(id: string, patch: Partial<Omit<Learner, 'id'>>) {
	if (!supabase || !account.session) return;
	let { error } = await supabase.from('learner').update(patch).eq('id', id);
	if (error && isMissingColumn(error)) ({ error } = await supabase.from('learner').update(base(patch)).eq('id', id));
	if (error) throw error;
	await loadAccount();
}

/** Famiglia: codice d'invito per il secondo adulto, entrata con il codice, uscita. */
export async function familyInvite(): Promise<string> {
	if (!supabase) throw new Error('offline');
	const { data, error } = await supabase.rpc('family_invite_create');
	if (error) throw error;
	return data as string;
}
export async function familyJoin(code: string) {
	if (!supabase) throw new Error('offline');
	const { error } = await supabase.rpc('family_join', { invite: code });
	if (error) throw error;
	await loadAccount();
}
export async function familyLeave(who: string | null = null) {
	if (!supabase) throw new Error('offline');
	const { error } = await supabase.rpc('family_leave', { who });
	if (error) throw error;
	await loadAccount();
}

/** Registro dei progressi: una riga per ogni azione del profilo attivo. */
export async function logEvent(type: string, item: string, result: Record<string, unknown> | null = null) {
	if (!supabase || !account.activeId) return;
	await supabase.from('event').insert({ learner: account.activeId, type, item, result });
}

/** Il corso di un profilo: lingua di casa → lingua che impara (null se la coppia non esiste ancora). */
export function learnerPair(l: Learner | null | undefined): Track | null {
	if (!l?.home_lang || !l.target_lang) return null;
	return pairFor(l.home_lang, l.target_lang)?.id ?? null;
}
/** Ordine del selettore: prima il corso del profilo attivo, poi quelli degli altri profili della famiglia, poi gli altri. */
export function pairsInOrder(): { id: Track; group: 'me' | 'family' | 'other' }[] {
	const mine = learnerPair(activeLearner());
	const fam = account.learners.map(learnerPair).filter((x): x is Track => !!x && x !== mine);
	const out: { id: Track; group: 'me' | 'family' | 'other' }[] = [];
	if (mine) out.push({ id: mine, group: 'me' });
	for (const f of fam) if (!out.some((o) => o.id === f)) out.push({ id: f, group: 'family' });
	for (const p of PAIRS) if (!out.some((o) => o.id === p.id)) out.push({ id: p.id, group: 'other' });
	return out;
}
/** Corso di partenza quando non si è dentro un corso: profilo attivo, poi ultimo usato, poi lingua del browser. */
export function defaultPair(last: string | null): Track {
	const mine = learnerPair(activeLearner());
	if (mine) return mine;
	if (last && getPair(last)) return last as Track;
	const nav = typeof navigator !== 'undefined' ? navigator.language.slice(0, 2) : 'it';
	return nav === 'ru' ? 'ru-it' : nav === 'en' ? 'en-it' : 'it-ru';
}
