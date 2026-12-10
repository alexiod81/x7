import { account } from '#lib/account.svelte';

/** Abbonamento online disponibile da (alessio 10/12/2026): IT→RU gennaio 2027, IT→EN febbraio 2027. */
export const SUB_FROM = 'gennaio 2027';

/** Link "Buy" dei prodotti Lemon Squeezy (Products > Share > link checkout). Vuoti finché il negozio non è pronto. */
export const PLANS: { id: string; name: string; price: string; url: string }[] = [
	{ id: 'mese', name: 'Mensile', price: '', url: '' },
	{ id: 'anno', name: 'Annuale', price: '', url: '' }
];
export const shopReady = () => PLANS.some((p) => p.url);

/** Link di pagamento con l'id dell'account (il webhook lo usa per attivare l'abbonamento) e l'email già compilata. */
export function checkoutUrl(planUrl: string): string {
	const u = new URL(planUrl);
	const s = account.session;
	if (s) {
		u.searchParams.set('checkout[custom][user_id]', s.user.id);
		if (s.user.email) u.searchParams.set('checkout[email]', s.user.email);
	}
	return u.toString();
}
