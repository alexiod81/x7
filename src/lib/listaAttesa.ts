import { supabase } from '#lib/supabase';
import type { Lang } from '#lib/account.svelte';

/** Lista d'attesa (alessio 12/12/2026): finché non arrivano i primi clienti il portale è privato.
 *  Chi vuole provarlo si iscrive qui e sceglie: prova omaggio oppure sconto 50% sul primo abbonamento early-bird.
 *  Si salva con la funzione waitlist_join (db/007_lista_attesa.sql); nessuno può leggere la lista dal portale. */
export type Interest = 'prova' | 'sconto';
export type WaitPair = 'it-en' | 'it-ru' | 'ru-it' | 'en-it' | 'altro';
export type Who = 'famiglia' | 'adulto' | 'scuola';

/** Testo del consenso: viene salvato com'è, insieme alla data, per dimostrare cosa ha accettato la persona. */
export const CONSENT: Record<Lang, string> = {
	it: 'Acconsento a ricevere email da Paroloop (info@paroloop.com) sulla prova omaggio, sullo sconto early-bird e sull’apertura del portale. Posso cancellarmi quando voglio rispondendo a un’email o scrivendo a info@paroloop.com. I miei dati restano nell’Unione Europea e non vengono venduti né ceduti ad altri.',
	ru: 'Я согласен(на) получать письма от Paroloop (info@paroloop.com) о бесплатном пробном доступе, скидке early-bird и открытии портала. Я могу отписаться в любой момент, ответив на письмо или написав на info@paroloop.com. Мои данные хранятся в Европейском союзе и не продаются и не передаются третьим лицам.',
	en: 'I agree to receive emails from Paroloop (info@paroloop.com) about the free trial, the early-bird discount and the portal opening. I can unsubscribe at any time by replying to an email or writing to info@paroloop.com. My data stays in the European Union and is never sold or passed on.'
};

export async function joinWaitlist(d: { email: string; interest: Interest; pair: WaitPair | null; who: Who | null; lang: Lang; source: string }) {
	if (!supabase) throw new Error('not configured');
	const { error } = await supabase.rpc('waitlist_join', {
		p_email: d.email.trim(), p_interest: d.interest, p_pair: d.pair, p_who: d.who, p_lang: d.lang, p_source: d.source, p_consent: CONSENT[d.lang]
	});
	if (error) throw error;
}
