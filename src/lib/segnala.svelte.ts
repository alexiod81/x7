/** «Segnala un errore» in ogni pagina (alessio 12/12/2026): un solo pannello per tutto il portale (Segnala.svelte, nel layout),
 *  aperto dai link piccoli SegnalaLink (fondo pagina + dentro esercizi, domande, schede) e dal pulsante di revisione di Olga.
 *  Invio a /api/segnala (worker/segnala.js): salva in Supabase (db/008_segnalazioni.sql) e manda l'email ad alessio. */
export const segnalaState = $state<{ open: boolean; place: string; sel: string; at: number }>({ open: false, place: '', sel: '', at: 0 });

const clean = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();
const visible = (el: Element) => (el as HTMLElement).offsetParent !== null || (el as HTMLElement).getClientRects().length > 0;

/** Titolo della pagina + il titolo di sezione visibile più vicino al centro dello schermo. */
function pagePlace(): string {
	const title = clean(document.title).replace(/^Paroloop\s*·\s*/, '');
	const mid = innerHeight / 2;
	let near = '';
	for (const h of document.querySelectorAll('main h1, main h2, main h3')) {
		if (!visible(h)) continue;
		if (h.getBoundingClientRect().top < mid) near = clean(h.textContent);
	}
	return [title, near && near !== title ? near : ''].filter(Boolean).join(' › ');
}

/** Dove si trova un elemento: titolo di pagina/sezione + contatore («Domanda 3 di 10») della sua sezione, se c'è. */
function placeNear(el: Element | null): string {
	if (!el) return pagePlace();
	const sec = el.closest('section') ?? el.closest('main');
	const h = sec?.querySelector('h1, h2, h3');
	const pager = [...(sec?.querySelectorAll('.pager') ?? [])].find(visible);
	const title = clean(document.title).replace(/^Paroloop\s*·\s*/, '');
	const head = clean(h?.textContent);
	return [title, head && head !== title ? head : '', clean(pager?.textContent)].filter(Boolean).join(' › ');
}

export function currentSelection(): string {
	return clean(getSelection()?.toString()).slice(0, 300);
}

/** Apre il pannello. detail = cosa c'è in quel punto (es. il testo della domanda); el = il link premuto. */
export function openSegnala(opts: { detail?: string; el?: Element | null; sel?: string } = {}) {
	const base = opts.el ? placeNear(opts.el) : pagePlace();
	segnalaState.place = [base, clean(opts.detail)].filter(Boolean).join(' › ').slice(0, 300);
	segnalaState.sel = opts.sel ?? currentSelection();
	segnalaState.at = Date.now();
	segnalaState.open = true;
}
