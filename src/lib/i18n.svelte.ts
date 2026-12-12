/** Lingua dei menu e delle spiegazioni (alessio 12/12/2026: famiglie miste, ogni profilo ha la sua lingua di casa).
 *  Dentro un corso la lingua è fissa (italiano→russo: italiano; russo→italiano: russo…);
 *  sulle pagine comuni (home, profili, abbonamento) segue il profilo attivo, poi la scelta fatta in fondo alla pagina, poi il browser. */
import type { Lang } from '#lib/account.svelte';

export const ui = $state<{ lang: Lang; pref: Lang | null }>({ lang: 'it', pref: null });
const KEY = 'x7.ui';

export function initUi() {
	const saved = localStorage.getItem(KEY) as Lang | null;
	if (saved === 'it' || saved === 'ru' || saved === 'en') ui.pref = saved;
	else {
		const b = (navigator.language || 'it').slice(0, 2);
		ui.pref = b === 'ru' || b === 'uk' ? 'ru' : null; // in Italia quasi tutti hanno il browser in italiano: l'inglese si sceglie
	}
}
export function setUi(l: Lang) {
	ui.pref = l;
	ui.lang = l;
	localStorage.setItem(KEY, l);
}

type Entry = { it: string; ru: string; en: string };
const D = {
	// testata e piede
	'nav.books': { it: 'Libri', ru: 'Книги', en: 'Books' },
	'nav.cards': { it: 'Carte', ru: 'Карточки', en: 'Cards' },
	'nav.review': { it: 'Ripasso', ru: 'Повторение', en: 'Review' },
	'nav.games': { it: 'Giochi', ru: 'Игры', en: 'Games' },
	'nav.path': { it: 'Percorso A1', ru: 'Курс A1', en: 'A1 course' },
	'nav.basics': { it: 'Basi', ru: 'Основы', en: 'Basics' },
	'nav.sounds': { it: 'Suoni', ru: 'Звуки', en: 'Sounds' },
	'nav.bridge': { it: 'Il ponte', ru: 'Мостик', en: 'The bridge' },
	'head.login': { it: 'Accedi', ru: 'Войти', en: 'Sign in' },
	'head.profiles': { it: 'Profili', ru: 'Профили', en: 'Profiles' },
	'head.course': { it: 'Corso', ru: 'Курс', en: 'Course' },
	'foot.all': { it: 'Tutti i corsi', ru: 'Все курсы', en: 'All courses' },
	'foot.sub': { it: 'Abbonamento', ru: 'Подписка', en: 'Subscription' },
	'foot.sounds_it': { it: 'Suoni dell’italiano', ru: 'Звуки итальянского', en: 'Sounds of Italian' },
	'foot.lang': { it: 'Lingua dei menu', ru: 'Язык меню', en: 'Menu language' },
	// accesso e lucchetti
	'gate.loading': { it: 'Carico…', ru: 'Загрузка…', en: 'Loading…' },
	'gate.login': { it: 'Per ora possono usare {what} solo le persone che provano il portale. Iscriviti alla lista d’attesa: prova omaggio o sconto del 50% sul primo abbonamento early-bird.', ru: 'Пока {what} — только для тех, кто тестирует портал. Запишитесь в список ожидания: бесплатный пробный доступ или скидка 50% на первую подписку early-bird.', en: 'For now {what} is open only to people testing the portal. Join the waiting list: a free trial or 50% off your first early-bird subscription.' },
	'gate.login_btn': { it: 'Iscriviti alla lista d’attesa', ru: 'Записаться в список ожидания', en: 'Join the waiting list' },
	'gate.login_note': { it: 'Le pagine dei libri dal QR, l’alfabeto e i suoni restano liberi, senza account.', ru: 'Страницы книг по QR-коду, алфавит и звуки открыты для всех, без аккаунта.', en: 'Book pages from the QR code, the alphabet and the sounds stay free, no account needed.' },
	'gate.have': { it: 'Hai già un accesso di prova? Entra', ru: 'Уже есть пробный доступ? Войти', en: 'Already have a trial account? Sign in' },
	'gate.paid': { it: 'Per usare {what} serve l’abbonamento Famiglia {pair}.', ru: 'Чтобы открыть {what}, нужна семейная подписка {pair}.', en: 'To use {what} you need the {pair} Family subscription.' },
	'gate.from': { it: 'L’abbonamento online sarà disponibile da {when}.', ru: 'Онлайн-подписка будет доступна с {when}.', en: 'The online subscription will be available from {when}.' },
	'gate.discover': { it: 'Scopri l’abbonamento', ru: 'О подписке', en: 'About the subscription' },
	'gate.free_note': { it: 'Gratis restano l’ascolto delle pagine del libro e le carte parola.', ru: 'Бесплатно остаются страницы книги и карточки слов из книги.', en: 'Book pages and the word cards from the book stay free.' },
	'pair.ru': { it: 'italiano–russo', ru: 'итальянский–русский', en: 'Italian–Russian' },
	'pair.en': { it: 'italiano–inglese', ru: 'итальянский–английский', en: 'Italian–English' },
	'what.cards': { it: 'le carte parola', ru: 'карточки слов', en: 'the word cards' },
	'what.review': { it: 'il ripasso', ru: 'повторение', en: 'the review' },
	'what.games': { it: 'i giochi', ru: 'игры', en: 'the games' },
	'what.path': { it: 'il percorso A1', ru: 'курс A1', en: 'the A1 course' },
	'what.basics': { it: 'le basi', ru: 'основы', en: 'the basics' },
	'what.unit': { it: 'questa unità', ru: 'этот урок', en: 'this unit' },
	'what.card': { it: 'questa scheda', ru: 'эту карточку', en: 'this page' },
	'what.sub': { it: 'l’abbonamento', ru: 'подписку', en: 'the subscription' },
	'what.bridge': { it: 'il ponte', ru: '«Мостик»', en: 'the bridge game' },
	'when.jan': { it: 'gennaio 2027', ru: 'января 2027', en: 'January 2027' },
	'when.feb': { it: 'febbraio 2027', ru: 'февраля 2027', en: 'February 2027' },
	// velocità
	'speed.btn': { it: 'Voce', ru: 'Голос', en: 'Voice' },
	'speed.title': { it: 'Cambia la velocità della voce', ru: 'Скорость голоса', en: 'Change the voice speed' },
	'speed.1': { it: 'normale', ru: 'обычно', en: 'normal' },
	'speed.0.75': { it: 'lenta', ru: 'медленно', en: 'slow' },
	'speed.0.55': { it: 'molto lenta', ru: 'очень медленно', en: 'very slow' },
	// giochi
	'g.back': { it: '← Giochi', ru: '← Игры', en: '← Games' },
	'g.again': { it: 'Gioca ancora', ru: 'Ещё раз', en: 'Play again' },
	'g.other': { it: 'Scegli un altro gioco', ru: 'Выбрать другую игру', en: 'Choose another game' },
	'g.listen': { it: '🔊 Ascolta', ru: '🔊 Слушать', en: '🔊 Listen' },
	'g.listen_again': { it: '🔊 Ascolta di nuovo', ru: '🔊 Ещё раз', en: '🔊 Listen again' },
	'g.write_in': { it: 'scrivi in {lang}', ru: 'напишите по-{lang}', en: 'write in {lang}' },
	'g.check': { it: 'Controlla', ru: 'Проверить', en: 'Check' },
	'g.right': { it: 'Giusto!', ru: 'Правильно!', en: 'Right!' },
	'g.was': { it: 'Era:', ru: 'Правильно:', en: 'It was:' },
	'g.next': { it: 'Avanti →', ru: 'Дальше →', en: 'Next →' },
	'g.which_card': { it: 'Quale carta hai sentito?', ru: 'Какую карточку вы услышали?', en: 'Which card did you hear?' },
	'g.tap_card': { it: 'Tocca una carta per sentirla.', ru: 'Нажмите на карточку, чтобы её услышать.', en: 'Tap a card to hear it.' },
	'g.record_new': { it: '🏆 Nuovo record!', ru: '🏆 Новый рекорд!', en: '🏆 New record!' },
	'g.record': { it: 'Il tuo record: {n}', ru: 'Ваш рекорд: {n}', en: 'Your record: {n}' },
	'g.lives': { it: 'vite', ru: 'жизни', en: 'lives' },
	'g.copy': { it: 'Ricopia la parola', ru: 'Перепишите слово', en: 'Copy the word' },
	'g.time_up': { it: 'Tempo scaduto!', ru: 'Время вышло!', en: 'Time’s up!' },
	// percorso
	'u.goals': { it: 'Obiettivi', ru: 'Цели', en: 'Goals' },
	'u.lup': { it: 'Lup spiega', ru: 'Луп объясняет', en: 'Lup explains' },
	'u.dialogues': { it: 'Dialoghi', ru: 'Диалоги', en: 'Dialogues' },
	'u.exercises': { it: 'Esercizi', ru: 'Упражнения', en: 'Exercises' },
	'u.test': { it: 'Mini test', ru: 'Мини-тест', en: 'Mini test' },
	'u.steps': { it: 'Tappe dell’unità', ru: 'Этапы урока', en: 'Unit steps' },
	'u.cando_h': { it: '🎯 Alla fine dell’unità so…', ru: '🎯 В конце урока я умею…', en: '🎯 At the end of the unit I can…' },
	'u.cando_hint': { it: 'Spunta ogni frase quando ti senti sicuro. Le spunte restano salvate su questo telefono.', ru: 'Отмечайте фразу, когда чувствуете себя уверенно. Отметки сохраняются на этом телефоне.', en: 'Tick each line when you feel confident. Ticks are saved on this phone.' },
	'u.basics_h': { it: '🧰 In questa unità usi anche queste basi', ru: '🧰 В этом уроке пригодятся эти основы', en: '🧰 This unit also uses these basics' },
	'u.basics0_h': { it: '🧰 Le basi sono nella Tappa 0', ru: '🧰 Основы — на этапе 0', en: '🧰 The basics are in Stop 0' },
	'u.basics0_hint': { it: 'Questa unità le usa: se non le hai ancora viste, parti da lì, una scheda alla volta.', ru: 'Этот урок их использует: если ещё не смотрел, начни оттуда, по одной карточке.', en: 'This unit uses them: if you haven’t seen them yet, start there, one card at a time.' },
	'u.basics0_go': { it: 'Vai alla Tappa 0 ▸', ru: 'К этапу 0 ▸', en: 'Go to Stop 0 ▸' },
	'u.basics_hint': { it: 'Schede brevi di Lup che spiegano da zero le cose usate in questa unità.', ru: 'Короткие карточки Лупа объясняют с нуля всё, что нужно в этом уроке.', en: 'Short pages by Lup explaining from scratch what this unit uses.' },
	'u.basics_all': { it: 'Tutte le basi', ru: 'Все основы', en: 'All the basics' },
	'u.how': { it: 'Come funziona', ru: 'Как это устроено', en: 'How it works' },
	'u.how1': { it: '<strong>🐌 Lup spiega</strong> la regola in {n} schede brevi.', ru: '<strong>🐌 Луп объясняет</strong> правило на {n} коротких карточках.', en: '<strong>🐌 Lup explains</strong> the rule in {n} short pages.' },
	'u.how2': { it: '<strong>💬 Dialoghi</strong>: {n} scenette con i personaggi, con pronuncia e traduzione.', ru: '<strong>💬 Диалоги</strong>: {n} сценки с героями, с произношением и переводом.', en: '<strong>💬 Dialogues</strong>: {n} short scenes with the characters, with pronunciation and translation.' },
	'u.how3': { it: '<strong>✏️ Esercizi</strong>: {n}, uno alla volta, con la spiegazione dell’errore.', ru: '<strong>✏️ Упражнения</strong>: {n}, по одному, с объяснением ошибок.', en: '<strong>✏️ Exercises</strong>: {n}, one at a time, with the mistake explained.' },
	'u.how4': { it: '<strong>🏁 Mini test</strong>: {n} domande per vedere se l’unità è superata.', ru: '<strong>🏁 Мини-тест</strong>: {n} вопросов, чтобы проверить себя.', en: '<strong>🏁 Mini test</strong>: {n} questions to see if you passed the unit.' },
	'u.pron': { it: 'Pronuncia', ru: 'Произношение', en: 'Pronunciation' },
	'u.transl': { it: 'Italiano', ru: 'Перевод', en: 'Translation' },
	'u.page_of': { it: 'Scheda {a} di {b}', ru: 'Карточка {a} из {b}', en: 'Page {a} of {b}' },
	'u.prev_page': { it: '← Scheda prima', ru: '← Назад', en: '← Previous' },
	'u.next_page': { it: 'Scheda dopo →', ru: 'Дальше →', en: 'Next →' },
	'u.prev_dlg': { it: '← Dialogo prima', ru: '← Предыдущий', en: '← Previous dialogue' },
	'u.next_dlg': { it: 'Dialogo dopo →', ru: 'Следующий →', en: 'Next dialogue →' },
	'u.ex_of': { it: 'Esercizio {a} di {b} · giuste {ok}', ru: 'Упражнение {a} из {b} · верно {ok}', en: 'Exercise {a} of {b} · right {ok}' },
	'u.q_of': { it: 'Domanda {a} di {b}', ru: 'Вопрос {a} из {b}', en: 'Question {a} of {b}' },
	'u.q_of_ok': { it: 'Domanda {a} di {b} · giuste {ok}', ru: 'Вопрос {a} из {b} · верно {ok}', en: 'Question {a} of {b} · right {ok}' },
	'u.prev': { it: '← Prima', ru: '← Назад', en: '← Back' },
	'u.next': { it: 'Avanti →', ru: 'Дальше →', en: 'Next →' },
	'u.skip': { it: 'Salta →', ru: 'Пропустить →', en: 'Skip →' },
	'u.to_test': { it: 'Vai al mini test →', ru: 'К мини-тесту →', en: 'Go to the mini test →' },
	'u.result': { it: 'Risultato: {s} su {n}.', ru: 'Результат: {s} из {n}.', en: 'Result: {s} out of {n}.' },
	'u.passed': { it: 'Bravissimo, unità superata! 🎉', ru: 'Отлично, урок пройден! 🎉', en: 'Well done, unit passed! 🎉' },
	'u.retry': { it: 'Rileggi «Lup spiega» e riprova.', ru: 'Перечитайте «Луп объясняет» и попробуйте ещё раз.', en: 'Read «Lup explains» again and retry.' },
	'u.unit': { it: 'Unità', ru: 'Урок', en: 'Unit' },
	'ex.right': { it: '✓ Giusto!', ru: '✓ Правильно!', en: '✓ Right!' },
	'ex.answer': { it: '✗ La risposta giusta è «{a}».', ru: '✗ Правильный ответ: «{a}».', en: '✗ The right answer is «{a}».' },
	'ex.order': { it: 'Metti in ordine le parole', ru: 'Поставьте слова по порядку', en: 'Put the words in order' },
	'ex.order_it': { it: 'Metti in ordine: «{t}»', ru: 'Составьте фразу: «{t}»', en: 'Put in order: «{t}»' },
	'u.listen_all': { it: 'Ascolta tutto il dialogo', ru: 'Слушать весь диалог', en: 'Listen to the whole dialogue' },
	'u.listen': { it: 'Ascolta', ru: 'Слушать', en: 'Listen' },
	'u.stop': { it: 'Ferma', ru: 'Стоп', en: 'Stop' },
	'ex.listen': { it: 'Ascolta e scegli che cosa vuol dire', ru: 'Послушайте и выберите, что это значит', en: 'Listen and choose what it means' },
	'ex.play': { it: 'Ascolta', ru: 'Слушать', en: 'Listen' },
	'ex.write': { it: 'Scrivi la parola che manca: «{t}»', ru: 'Напишите пропущенное слово: «{t}»', en: 'Write the missing word: «{t}»' },
	'ex.check': { it: 'Controlla', ru: 'Проверить', en: 'Check' },
	'ex.say': { it: '✗ Si dice: «{a}»', ru: '✗ Правильно: «{a}»', en: '✗ It’s: «{a}»' },
	// basi
	'b.idea': { it: 'L’idea', ru: 'Идея', en: 'The idea' },
	'b.try': { it: 'Prova tu', ru: 'Попробуйте', en: 'Your turn' },
	'b.parts': { it: 'Parti della scheda', ru: 'Части карточки', en: 'Parts of the page' },
	'b.done': { it: '✓ Scheda già fatta. Puoi ripassarla quando vuoi.', ru: '✓ Карточка пройдена. Можно повторить в любое время.', en: '✓ Already done. You can review it any time.' },
	'b.where': { it: 'Dove ti serve', ru: 'Где пригодится', en: 'Where you need it' },
	'b.in_path': { it: 'Nel Percorso A1:', ru: 'В курсе A1:', en: 'In the A1 course:' },
	'b.unit_n': { it: 'unità {n}', ru: 'урок {n}', en: 'unit {n}' },
	'b.length': { it: '{p} pagine brevi di Lup, poi {q} domande. Circa 5 minuti.', ru: '{p} коротких страниц от Лупа, потом {q} вопросов. Около 5 минут.', en: '{p} short pages by Lup, then {q} questions. About 5 minutes.' },
	'b.page_of': { it: 'Pagina {a} di {b}', ru: 'Страница {a} из {b}', en: 'Page {a} of {b}' },
	'b.prev': { it: '← Pagina prima', ru: '← Назад', en: '← Previous' },
	'b.next': { it: 'Pagina dopo →', ru: 'Дальше →', en: 'Next →' },
	'b.trick': { it: '🐌 Il trucco di Lup', ru: '🐌 Секрет Лупа', en: '🐌 Lup’s trick' },
	'b.listen': { it: 'Ascolta', ru: 'Слушать', en: 'Listen' },
	'b.m': { it: 'maschile', ru: 'мужской род', en: 'masculine' },
	'b.f': { it: 'femminile', ru: 'женский род', en: 'feminine' },
	'b.n': { it: 'neutro', ru: 'средний род', en: 'neuter' },
	'b.next_card': { it: 'Scheda dopo', ru: 'Следующая карточка', en: 'Next page' },
	'b.all': { it: 'Tutte le basi', ru: 'Все основы', en: 'All the basics' },
	'b.finished': { it: 'Fatto! {ok} giuste su {n}.', ru: 'Готово! Верно {ok} из {n}.', en: 'Done! {ok} right out of {n}.' },
	'b.units': { it: 'Unità {u}', ru: 'Урок {u}', en: 'Unit {u}' },
	'b.page_apart': { it: 'pagina a parte', ru: 'отдельная страница', en: 'separate page' },
	'b.soon': { it: 'In preparazione', ru: 'Готовится', en: 'Coming soon' },
	// carte
	'c.sing': { it: 'singolare', ru: 'ед. число', en: 'singular' },
	'c.plural': { it: 'plurale', ru: 'мн. число', en: 'plural' },
	'c.same_pl': { it: 'al plurale non cambia', ru: 'во множественном числе не меняется', en: 'same in the plural' },
	'c.only_pl': { it: 'si usa al plurale', ru: 'только во множественном числе', en: 'used in the plural' },
	'c.forms': { it: 'forme', ru: 'формы', en: 'forms' },
	'c.locked_sub': { it: '🔒 con l’abbonamento', ru: '🔒 по подписке', en: '🔒 with the subscription' },
	'c.in_book': { it: '📖 Nel libro {n}', ru: '📖 В книге {n}', en: '📖 In book {n}' },
	'c.ant': { it: 'Contrari', ru: 'Противоположности', en: 'Opposites' },
	'c.pair': { it: 'In coppia', ru: 'Пары', en: 'Pairs' },
	'c.sim': { it: 'Parole collegate', ru: 'Связанные слова', en: 'Related words' },
	'c.none': { it: 'Nessuna parola collegata per ora.', ru: 'Пока нет связанных слов.', en: 'No related words yet.' },
	'c.tap': { it: 'Tocca per girare', ru: 'Нажмите, чтобы перевернуть', en: 'Tap to flip' },
	// ripasso
	'r.title': { it: 'Ripasso di {m} minuti', ru: 'Повторение за {m} минут', en: '{m}-minute review' },
	'r.hint': { it: 'Prima le parole che hai incontrato nel libro e nelle carte, poi le altre del percorso A0→A1. Le carte che sai tornano più tardi, quelle che non sai tornano presto.', ru: 'Сначала слова, которые вы встретили в книге и карточках, потом остальные слова курса A0→A1. Слова, которые вы знаете, вернутся позже, а незнакомые — скоро.', en: 'First the words you met in the book and on the cards, then the rest of the A0→A1 course. Cards you know come back later, the others come back soon.' },
	'r.profile': { it: 'Crea un profilo per salvare i progressi di ogni persona.', ru: 'Создайте профиль, чтобы сохранять прогресс каждого.', en: 'Create a profile to save each person’s progress.' },
	'r.well': { it: 'Bravo! 🎉', ru: 'Молодец! 🎉', en: 'Well done! 🎉' },
	'r.done': { it: '{d} carte ripassate, {ok} sapute.', ru: 'Повторено карточек: {d}, знали: {ok}.', en: '{d} cards reviewed, {ok} known.' },
	'r.free': { it: 'Senza abbonamento il ripasso usa le parole dei libri già usciti.', ru: 'Без подписки в повторении — слова из уже вышедших книг.', en: 'Without a subscription the review uses the words from the books already out.' },
	'r.none': { it: 'Per oggi non ci sono altre carte da ripassare.', ru: 'На сегодня больше нечего повторять.', en: 'No more cards to review today.' },
	'r.restart': { it: 'Ricomincia', ru: 'Начать снова', en: 'Start again' },
	'r.todo': { it: '{n} da fare', ru: 'осталось {n}', en: '{n} to go' },
	'r.tap': { it: 'Tocca per vedere che cosa significa', ru: 'Нажмите, чтобы увидеть перевод', en: 'Tap to see what it means' },
	'r.no': { it: 'Non ancora', ru: 'Ещё нет', en: 'Not yet' },
	'r.yes': { it: 'Lo sapevo', ru: 'Знаю', en: 'I knew it' },
	// pagine dei libri
	'p.listen_page': { it: '🔊 Ascolta la pagina', ru: '🔊 Слушать страницу', en: '🔊 Listen to the page' },
	'p.stop': { it: '⏹ Ferma', ru: '⏹ Стоп', en: '⏹ Stop' },
	'p.pages': { it: 'pagine', ru: 'страницы', en: 'pages' },
	'p.read': { it: 'Leggi', ru: 'Читать', en: 'Read' },
	'p.refrain': { it: 'Ritornello', ru: 'Припев', en: 'Refrain' },
	'p.prev': { it: '← Pagine prima', ru: '← Назад', en: '← Previous pages' },
	'p.next': { it: 'Pagine dopo →', ru: 'Дальше →', en: 'Next pages →' },
	'p.voice_note': { it: 'Voce del dispositivo: le registrazioni con le voci dei personaggi arriveranno presto.', ru: 'Пока читает голос устройства: записи с голосами героев скоро появятся.', en: 'Read by your device’s voice for now: recordings with the characters’ voices are coming soon.' },
	// pronuncia
	'pr.try': { it: '🎤 Prova a dirla', ru: '🎤 Попробуйте сказать', en: '🎤 Try saying it' },
	'pr.mic_err': { it: 'Non riesco a usare il microfono. Controlla di aver dato il permesso al browser.', ru: 'Не получается включить микрофон. Проверьте, что браузеру дано разрешение.', en: 'I can’t use the microphone. Check that the browser has permission.' },
	'pr.heard_err': { it: 'Non sono riuscito a sentire bene, riprova.', ru: 'Не расслышал, попробуйте ещё раз.', en: 'I couldn’t hear well, try again.' },
	'pr.login': { it: '🎤 Per controllare la pronuncia {a}accedi{/a} (serve l’abbonamento).', ru: '🎤 Чтобы проверить произношение, {a}войдите{/a} (нужна подписка).', en: '🎤 To check your pronunciation {a}sign in{/a} (subscription needed).' },
	'pr.paid': { it: '🔒 Il controllo della pronuncia è compreso nell’abbonamento.', ru: '🔒 Проверка произношения входит в подписку.', en: '🔒 Pronunciation check is included in the subscription.' },
	'pr.nomic': { it: '🎤 Questo browser non permette di usare il microfono. Prova con Chrome o Safari aggiornati.', ru: '🎤 Этот браузер не даёт использовать микрофон. Попробуйте свежий Chrome или Safari.', en: '🎤 This browser doesn’t allow the microphone. Try an up-to-date Chrome or Safari.' },
	'pr.c_title': { it: '🎤 Controllo della pronuncia', ru: '🎤 Проверка произношения', en: '🎤 Pronunciation check' },
	'pr.c_text': { it: 'Quando premi il microfono registriamo pochi secondi di voce e li mandiamo a Microsoft Azure solo per dare il voto alla pronuncia. La voce non viene salvata, né da noi né per addestrare programmi: teniamo solo il voto, nei progressi del profilo.', ru: 'Когда вы нажимаете на микрофон, мы записываем несколько секунд голоса и отправляем их в Microsoft Azure только для оценки произношения. Голос не сохраняется ни у нас, ни для обучения программ: остаётся только оценка в прогрессе профиля.', en: 'When you press the microphone we record a few seconds of voice and send them to Microsoft Azure only to score the pronunciation. The voice is not saved, not by us and not to train software: we keep only the score, in the profile’s progress.' },
	'pr.c_adult': { it: 'Sono un adulto (il genitore o l’insegnante, se parla un bambino) e do il consenso.', ru: 'Я взрослый (родитель или учитель, если говорит ребёнок) и даю согласие.', en: 'I am an adult (the parent or teacher, if a child is speaking) and I give consent.' },
	'pr.c_on': { it: 'Attiva il microfono', ru: 'Включить микрофон', en: 'Turn on the microphone' },
	'pr.focus': { it: 'Il suono {n}:', ru: 'Звук {n}:', en: 'The sound {n}:' },
	'pr.heard': { it: 'Ho sentito:', ru: 'Я услышал:', en: 'I heard:' },
	'pr.legend': { it: '{g}verde{/g} bene · {y}giallo{/y} quasi · {r}rosso{/r} da rifare', ru: '{g}зелёный{/g} хорошо · {y}жёлтый{/y} почти · {r}красный{/r} ещё раз', en: '{g}green{/g} good · {y}yellow{/y} almost · {r}red{/r} try again' },
	'pr.rec': { it: '⏺ Ti ascolto… tocca quando hai finito', ru: '⏺ Слушаю… нажмите, когда закончите', en: '⏺ Listening… tap when you’re done' },
	'pr.wait': { it: '⏳ Controllo…', ru: '⏳ Проверяю…', en: '⏳ Checking…' },
	'pr.again': { it: '🎤 Riprova', ru: '🎤 Ещё раз', en: '🎤 Try again' },
	'pr.model': { it: '🔊 Ascolta come si dice', ru: '🔊 Послушать, как говорится', en: '🔊 Listen to how it’s said' },
	'pr.withdraw': { it: 'Ritira il consenso al microfono', ru: 'Отозвать согласие на микрофон', en: 'Withdraw microphone consent' },
	'pr.v0': { it: 'Non ti ho sentito. Avvicinati al telefono e riprova.', ru: 'Я вас не услышал. Поднесите телефон ближе и попробуйте ещё раз.', en: 'I didn’t hear you. Move closer to the phone and try again.' },
	'pr.v1': { it: 'Perfetto!', ru: 'Отлично!', en: 'Perfect!' },
	'pr.v2': { it: 'Bravo, quasi perfetto!', ru: 'Молодец, почти идеально!', en: 'Well done, nearly perfect!' },
	'pr.v3': { it: 'Ci sei quasi: ascolta e riprova.', ru: 'Почти получилось: послушайте и попробуйте ещё раз.', en: 'Almost there: listen and try again.' },
	'pr.v4': { it: 'Ascolta bene il modello e riprova.', ru: 'Послушайте образец и попробуйте ещё раз.', en: 'Listen carefully to the model and try again.' },
	'pr.e_login': { it: 'Accedi per usare la pronuncia.', ru: 'Войдите, чтобы проверять произношение.', en: 'Sign in to use pronunciation.' },
	'pr.e_off': { it: 'Il controllo della pronuncia non è ancora attivo.', ru: 'Проверка произношения пока не включена.', en: 'Pronunciation check is not active yet.' },
	'pr.e_busy': { it: 'Troppe prove insieme: riprova tra qualche secondo.', ru: 'Слишком много попыток сразу: подождите несколько секунд.', en: 'Too many tries at once: try again in a few seconds.' },
	'pr.e_net': { it: 'Connessione assente, riprova.', ru: 'Нет соединения, попробуйте ещё раз.', en: 'No connection, try again.' },
	// lingue
	'lang.it': { it: 'Italiano', ru: 'Итальянский', en: 'Italian' },
	'lang.ru': { it: 'Russo', ru: 'Русский', en: 'Russian' },
	'lang.en': { it: 'Inglese', ru: 'Английский', en: 'English' },
	'lang.it_in': { it: 'italiano', ru: 'итальянски', en: 'Italian' }
} satisfies Record<string, Entry>;
export type Key = keyof typeof D;

/** Testo nella lingua dei menu; {nome} si sostituisce con vars.nome. */
export function t(key: Key, vars: Record<string, string | number> = {}, lang: Lang = ui.lang): string {
	let s = D[key][lang] ?? D[key].it;
	for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
	return s;
}
/** Testo scritto direttamente nelle tre lingue (per frasi usate una volta sola). */
export const tr3 = (x: Entry, lang: Lang = ui.lang) => x[lang] ?? x.it;
