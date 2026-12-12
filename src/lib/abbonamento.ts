import { account, type Course } from '#lib/account.svelte';
import { t } from '#lib/i18n.svelte';

/** Abbonamento Famiglia per coppia di lingue, valido nei due sensi (alessio 12/12/2026).
 *  Online da (alessio 10/12/2026): italiano–russo gennaio 2027, italiano–inglese febbraio 2027. */
export const SUB_FROM_BY: Record<Course, string> = { ru: 'gennaio 2027', en: 'febbraio 2027' };
export const subFrom = (c: Course = 'ru') => t(c === 'en' ? 'when.feb' : 'when.jan');
/** IN SOSPESO (alessio 12/12/2026 09:32): prezzi non definiti, Lemon Squeezy fermo, la pagina dice «prezzi in definizione».
 *  Bozza dei prezzi Famiglia (alessio 12/12/2026): fino a 6 profili e 2 adulti con «Chiedi a Lup», le due direzioni incluse.
 *  Prezzo fondatore: 29,95 € il primo anno per chi arriva dal libro (codice sconto Lemon Squeezy, fino a marzo 2027). */
export const PRICE = { month: '4,90 €', year: '39 €', founder: '29,95 €', founderUntil: { it: 'marzo 2027', ru: 'марта 2027', en: 'March 2027' } };
/** @deprecated usare subFrom(corso) */
export const SUB_FROM = SUB_FROM_BY.ru;

/** Link "Buy" dei prodotti Lemon Squeezy (Products > Share > link checkout), uno per corso e durata. Vuoti finché il negozio non è pronto. */
export const PLANS: { course: Course; id: string; name: string; price: string; url: string }[] = [
	{ course: 'ru', id: 'ru-mese', name: 'Mensile', price: '4,90 €', url: '' },
	{ course: 'ru', id: 'ru-anno', name: 'Annuale', price: '39 €', url: '' },
	{ course: 'en', id: 'en-mese', name: 'Mensile', price: '4,90 €', url: '' },
	{ course: 'en', id: 'en-anno', name: 'Annuale', price: '39 €', url: '' }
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
