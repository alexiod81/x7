/** Sezioni del pannello admin (solo account in app_admin). Per aggiungerne una: una riga qui + la sua pagina in src/routes/admin/. */
export const ADMIN_SEZIONI: { href: string; label: string }[] = [
	{ href: '/admin', label: 'Account' },
	{ href: '/numeri', label: 'Numeri' },
	{ href: '/segnalazioni', label: 'Segnalazioni' }
];
