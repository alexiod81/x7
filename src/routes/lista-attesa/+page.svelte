<script lang="ts">
	import ListaAttesa from '../../lib/ListaAttesa.svelte';
	import { tr3, setUi } from '#lib/i18n.svelte';
	import { onMount } from 'svelte';
	// dal sito in inglese o in russo: ?lang=en|ru apre la pagina in quella lingua
	onMount(() => {
		const l = new URLSearchParams(location.search).get('lang');
		if (l === 'en' || l === 'ru' || l === 'it') setUi(l);
	});
	const x = (it: string, ru: string, en: string) => tr3({ it, ru, en });
</script>

<svelte:head><title>Paroloop · {x('Sconto early-bird', 'Скидка early-bird', 'Early-bird discount')}</title></svelte:head>

<h1>{x('Abbonamento: prenota lo sconto early-bird', 'Подписка: забронируйте скидку early-bird', 'Subscription: book the early-bird discount')}</h1>
<p class="lead">{x('L’account gratuito è già aperto: carte parola dei libri, ripasso del giorno e progressi salvati. Percorso A1, basi, giochi e test sono in abbonamento, che apre a breve: lascia l’email per il 50% di sconto sul primo abbonamento early-bird, oppure chiedi una prova completa omaggio.', 'Бесплатный аккаунт уже открыт: карточки слов из книг, повторение дня и сохранённый прогресс. Курс A1, основы, игры и тест входят в подписку, которая скоро откроется: оставьте почту, чтобы получить скидку 50% на первую подписку early-bird, или попросите бесплатный полный пробный доступ.', 'The free account is already open: word cards from the books, daily review and saved progress. The A1 course, basics, games and test come with the subscription, which opens soon: leave your email for 50% off your first early-bird subscription, or ask for a free full trial.')}</p>
<ListaAttesa source="portale" />
<p class="free">{x('Già liberi per tutti, senza account:', 'Уже открыто для всех, без аккаунта:', 'Already free for everyone, no account needed:')} <a href="/it-ru/alfabeto">{x('l’alfabeto russo', 'русский алфавит', 'the Russian alphabet')}</a> · <a href="/it-en/suoni">{x('i suoni dell’inglese', 'звуки английского', 'English sounds')}</a> · {x('le pagine dei libri dal QR.', 'страницы книг по QR-коду.', 'the book pages from the QR code.')}</p>
<p class="small"><a href="/profili">{x('Hai già un accesso di prova? Entra', 'Уже есть пробный доступ? Войти', 'Already have a trial account? Sign in')}</a></p>

<style>
	h1 { font-size: 1.5rem; margin: 0.5rem 0; }
	.lead { max-width: 560px; }
	.free { margin-top: 1.4rem; }
	.small { font-size: 0.85rem; color: #6b7280; }
</style>
