import { supabase, type Session } from '#lib/supabase';

export type Learner = {
	id: string;
	nickname: string;
	age_band: string | null;
	mode: 'child' | 'adult';
	avatar: string | null;
};

export type AccountProfile = {
	kind: 'family' | 'school' | 'adult';
	subscribed: boolean;
	sub_status?: string | null;
	sub_renews_at?: string | null;
	sub_ends_at?: string | null;
	sub_portal_url?: string | null;
};

/** Corsi (una lingua = un abbonamento). alessio 11/12/2026: chi ne ha più di uno passa da un corso all'altro, senza miscugli. */
export type Course = 'ru' | 'en';
export const COURSES: { id: Course; flag: string; name: string; home: string }[] = [
	{ id: 'ru', flag: '🇷🇺', name: 'Russo', home: '/russo' },
	{ id: 'en', flag: '🇬🇧', name: 'Inglese', home: '/en' }
];
/** Il corso di una pagina: tutto ciò che sta sotto /en è inglese, il resto russo. */
export const courseOf = (path: string): Course => (path === '/en' || path.startsWith('/en/') ? 'en' : 'ru');
export type Subscription = { sub_id: string; course: Course; status: string; renews_at: string | null; ends_at: string | null; portal_url: string | null };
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
}>({ ready: false, session: null, profile: null, learners: [], activeId: null, subs: [], courses: [] });

/** Abbonato a quel corso? (subscribed = accesso completo dato a mano, per prove e per alessio) */
export function hasCourse(c: Course): boolean {
	return !!account.profile?.subscribed || account.courses.includes(c);
}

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
		return;
	}
	const [{ data: prof }, { data: learners }, { data: subs }] = await Promise.all([
		supabase.from('account_profile').select('*').maybeSingle(),
		supabase.from('learner').select('id, nickname, age_band, mode, avatar').order('created_at'),
		supabase.from('subscription').select('sub_id, course, status, renews_at, ends_at, portal_url')
	]);
	const profile = (prof as AccountProfile) ?? null;
	account.subs = (subs as Subscription[] | null) ?? [];
	const now = Date.now();
	account.courses = [...new Set(account.subs.filter((x) => ACTIVE_SUB.has(x.status) && (!x.ends_at || Date.parse(x.ends_at) > now)).map((x) => x.course))];
	// abbonati al russo: prima carichiamo le parole riservate, poi mostriamo il profilo (così le carte si sbloccano già complete)
	if ((profile?.subscribed || account.courses.includes('ru')) && account.session) {
		const { loadExtra } = await import('#lib/content');
		await loadExtra(account.session.access_token);
	}
	account.profile = profile;
	account.learners = (learners as Learner[]) ?? [];
	const saved = localStorage.getItem(ACTIVE_KEY);
	account.activeId = account.learners.some((l) => l.id === saved) ? saved : (account.learners[0]?.id ?? null);
}

export function setActive(id: string) {
	account.activeId = id;
	localStorage.setItem(ACTIVE_KEY, id);
}

export async function sendMagicLink(email: string) {
	if (!supabase) throw new Error('Accesso non ancora configurato');
	const { error } = await supabase.auth.signInWithOtp({
		email,
		options: { emailRedirectTo: `${location.origin}/profili` }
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
	const { data, error } = await supabase
		.from('learner')
		.insert({ ...l, owner: account.session.user.id })
		.select('id')
		.single();
	if (error) throw error;
	await loadAccount();
	if (data) setActive(data.id);
}

/** Registro dei progressi: una riga per ogni azione del profilo attivo. */
export async function logEvent(type: string, item: string, result: Record<string, unknown> | null = null) {
	if (!supabase || !account.activeId) return;
	await supabase.from('event').insert({ learner: account.activeId, type, item, result });
}
