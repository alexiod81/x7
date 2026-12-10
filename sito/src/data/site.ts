/** Dati condivisi del sito promozionale paroloop.com (separato dal portale app.paroloop.com). */
export const SITE = 'https://paroloop.com';
export const APP = 'https://app.paroloop.com';
export const NAME = 'Paroloop';
export const SLOGAN = 'Imparare le lingue ad ogni età';

/** Link del portale. «Prova gratis» porta alla creazione dell'account (carte del libro gratuite). */
export const LINKS = {
  prova: `${APP}/profili`,
  accedi: `${APP}/profili`,
  abbonati: `${APP}/abbonamento`,
  alfabeto: `${APP}/alfabeto`,
  parole: `${APP}/parole`
};

/** Prezzi: da riempire quando i prodotti Lemon Squeezy sono pronti (vuoto = «prezzo in arrivo»). */
export const PRICES = { mese: '', anno: '' };
/** Abbonamento online (alessio 10/12/2026): italiano-russo da gennaio 2027, italiano-inglese da febbraio 2027. Finché OPEN è false la pagina prezzi invita a creare l’account gratuito. */
export const SUBSCRIPTION = { open: false, ru: 'gennaio 2027', en: 'febbraio 2027' };

export type Friend = { id: string; name: string; kind: string; detail: string; color: string; ru: string; pron: string; it: string; tint: string; img: string; pose: string };
export const FRIENDS: Friend[] = [
  { id: 'dario', name: 'Dario', kind: 'il delfino', detail: 'Sempre in mare, non molla mai il suo frisbee.', color: '#7CC6F2', ru: 'голубо́й', pron: 'galubói', it: 'azzurro', tint: '#E4F4FD', img: 'dario_parla', pose: 'dario_esulta' },
  { id: 'kalyna', name: 'Kalyna', kind: 'la koala', detail: 'Corona di fiori rossi e un quaderno rosso sempre con sé.', color: '#F7D33C', ru: 'жёлтый', pron: 'zhóltyi', it: 'giallo', tint: '#FFF4C7', img: 'kalyna_parla', pose: 'kalyna_esulta' },
  { id: 'milo', name: 'Milo', kind: 'il mammut', detail: 'Grande, lento e gentile, con la sua lanterna.', color: '#8E5A33', ru: 'кори́чневый', pron: 'karícnivyi', it: 'marrone', tint: '#F3E6D8', img: 'milo_parla', pose: 'milo_esulta' },
  { id: 'fleur', name: 'Fleur', kind: 'la fenicottera', detail: 'Basco in testa, flauto in mano, su una zampa sola.', color: '#F48FA2', ru: 'ро́зовый', pron: 'rózavyi', it: 'rosa', tint: '#FFE1EC', img: 'fleur_parla', pose: 'fleur_esulta' },
  { id: 'tomas', name: 'Tomás', kind: 'il tigrotto', detail: 'Il più piccolo: fascia sulla fronte, cerotto e palla.', color: '#9A97A3', ru: 'се́рый', pron: 'siéryi', it: 'grigio', tint: '#EEEDF2', img: 'tomas_parla', pose: 'tomas_esulta' },
  { id: 'romy', name: 'Romy', kind: 'la robottina', detail: 'Una lanterna che cambia luce con l’umore. «Bip-bip, trovato!»', color: '#8E5BD8', ru: 'фиоле́товый', pron: 'fialiétavyi', it: 'viola', tint: '#E8E0FA', img: 'romy_parla', pose: 'romy_esulta' },
  { id: 'esmee', name: 'Esmee', kind: 'l’elfa', detail: 'Cappello verde con un tulipano e tanta voglia di cantare.', color: '#4DB04A', ru: 'зелёный', pron: 'ziliónyi', it: 'verde', tint: '#DFF3D2', img: 'esmee_parla', pose: 'esmee_esulta' }
];

export type Volume = { n: number; slug: string; it: string; ru: string; pron: string; hero: string; blurb: string; published: boolean; amazon: string };
/** published: true quando il libro è in vendita (allora compare il link Amazon). amazon: link alla scheda Amazon. */
export const VOLUMES: Volume[] = [
  { n: 1, slug: '1-il-pezzo-della-mappa', it: 'Il pezzo della mappa', ru: 'Кусо́к ка́рты', pron: 'Kusók kárty', hero: 'dario', blurb: 'Tra le onde Dario trova una bottiglia con dentro un pezzo di mappa. I sette amici partono in barca: pesci, meduse, una foca, una tempesta e una grotta piena di sorprese.', published: false, amazon: '' },
  { n: 2, slug: '2-la-festa-a-sorpresa', it: 'La festa a sorpresa', ru: 'Сюрпри́з для Кали́ны', pron: 'Siurprís dlia Kalíny', hero: 'kalyna', blurb: 'È il compleanno di Kalyna, ma lei crede che tutti l’abbiano dimenticato. Gli amici preparano una festa a sorpresa con la sua famiglia: torta, palloncini, un regalo… e un nuovo pezzo di mappa.', published: false, amazon: '' },
  { n: 3, slug: '3-il-grande-viaggio-di-milo', it: 'Il grande viaggio di Milo', ru: 'Ми́ло и ка́рта', pron: 'Mílo i kárta', hero: 'milo', blurb: '', published: false, amazon: '' },
  { n: 4, slug: '4-il-giardino-dei-colori-di-fleur', it: 'Il giardino dei colori di Fleur', ru: 'Сад Флёр', pron: 'Sat Fliór', hero: 'fleur', blurb: '', published: false, amazon: '' },
  { n: 5, slug: '5-la-grande-gara-di-tomas', it: 'La grande gara di Tomás', ru: 'Ку́бок для кома́нды', pron: 'Kúbak dlia kamándy', hero: 'tomas', blurb: '', published: false, amazon: '' },
  { n: 6, slug: '6-il-razzo-di-romy', it: 'Il razzo di Romy', ru: 'Раке́та Ро́ми', pron: 'Rakiéta Rómi', hero: 'romy', blurb: '', published: false, amazon: '' },
  { n: 7, slug: '7-il-concerto-dei-sette-amici', it: 'Il concerto dei sette amici', ru: 'Пе́сня Эсме́', pron: 'Piésnia Esmé', hero: 'esmee', blurb: '', published: false, amazon: '' }
];
/** Volumi con una pagina propria sul sito (priorità alessio: 1 e 2 per primi). */
export const SITE_VOLUMES = VOLUMES.filter((v) => v.n <= 2);

/** Date annunciate da alessio (10/12/2026): collana IT→RU completa su Amazon entro gennaio 2027, collana IT→EN a febbraio 2027. */
export const RU_SERIES_DONE = 'gennaio 2027';
export const EN_LAUNCH = 'febbraio 2027';

export const LANGS: { name: string; native: string; state: string; label?: string }[] = [
  { name: 'Russo', native: 'Русский', state: 'disponibile' },
  { name: 'Inglese', native: 'English', state: 'in preparazione', label: 'da febbraio 2027' },
  { name: 'Spagnolo', native: 'Español', state: 'in programma' },
  { name: 'Tedesco', native: 'Deutsch', state: 'in programma' },
  { name: 'Olandese', native: 'Nederlands', state: 'in programma' },
  { name: 'Francese', native: 'Français', state: 'in programma' }
];
