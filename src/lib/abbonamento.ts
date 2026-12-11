import { account, type Course } from '#lib/account.svelte';

/** Un abbonamento per ogni lingua (alessio 11/12/2026). Online da (alessio 10/12/2026): IT→RU gennaio 2027, IT→EN febbraio 2027. */
export const SUB_FROM_BY: Record<Course, string> = { ru: 'gennaio 2027', en: 'febbraio 2027' };
export const subFrom = (c: Course = 'ru') => SUB_FROM_BY[c];
/** @deprecated usare subFrom(corso) */
export const SUB_FROM = SUB_FROM_BY.ru;

/** Link "Buy" dei prodotti Lemon Squeezy (Products > Share > link checkout), uno per corso e durata. Vuoti finché il negozio non è pronto. */
export const PLANS: { course: Course; id: string; name: string; price: string; url: string }[] = [
	{ course: 'ru', id: 'ru-mese', name: 'Mensile', price: '', url: '' },
	{ course: 'ru', id: 'ru-anno', name: 'Annuale', price: '', url: '' },
	{ course: 'en', id: 'en-mese', name: 'Mensile', price: '', url: '' },
	{ course: 'en', id: 'en-anno', name: 'Annuale', price: '', url: '' }
];
export const shopReady = (c?: Course) => PLANS.some((p) => p.url && (!c || p.course === c));

/** Link di pagamento con l'id dell'account e il corso (il webhook li usa per attivare l'abbonamento giusto) e l'email già compilata. */
export function checkoutUrl(planUrl: string, course: Course): string {
	const u = new URL(planUrl);
	const s = account.session;
	u.searchParams.set('checkout[custom][course]', course);
	if (s) {
		u.searchParams.set('checkout[custom][user_id]', s.user.id);
		if (s.user.email) u.searchParams.set('checkout[email]', s.user.email);
	}
	return u.toString();
}
