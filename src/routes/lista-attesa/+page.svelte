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

<svelte:head><title>Paroloop · {x('Lista d’attesa', 'Список ожидания', 'Waiting list')}</title></svelte:head>

<h1>{x('Paroloop è in prova privata', 'Paroloop в закрытом тестировании', 'Paroloop is in private testing')}</h1>
<p class="lead">{x('Stiamo provando il portale con le prime famiglie. Iscriviti alla lista d’attesa e scegli: una prova omaggio appena apriamo i primi posti, oppure lo sconto del 50% sul primo abbonamento early-bird.', 'Мы тестируем портал с первыми семьями. Запишитесь в список ожидания и выберите: бесплатный пробный доступ, как только откроем первые места, или скидку 50% на первую подписку early-bird.', 'We’re testing the portal with the first families. Join the waiting list and choose: a free trial as soon as the first places open, or 50% off your first early-bird subscription.')}</p>
<ListaAttesa source="portale" />
<p class="free">{x('Già liberi per tutti, senza account:', 'Уже открыто для всех, без аккаунта:', 'Already free for everyone, no account needed:')} <a href="/it-ru/alfabeto">{x('l’alfabeto russo', 'русский алфавит', 'the Russian alphabet')}</a> · <a href="/it-en/suoni">{x('i suoni dell’inglese', 'звуки английского', 'English sounds')}</a> · {x('le pagine dei libri dal QR.', 'страницы книг по QR-коду.', 'the book pages from the QR code.')}</p>
<p class="small"><a href="/profili">{x('Hai già un accesso di prova? Entra', 'Уже есть пробный доступ? Войти', 'Already have a trial account? Sign in')}</a></p>

<style>
	h1 { font-size: 1.5rem; margin: 0.5rem 0; }
	.lead { max-width: 560px; }
	.free { margin-top: 1.4rem; }
	.small { font-size: 0.85rem; color: #6b7280; }
</style>
