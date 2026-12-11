<script lang="ts">
	import { onMount } from 'svelte';
	/** Pagina di ascolto per alessio (non indicizzata): prova regia v4 russo e voci inglesi candidate. */
	type Voce = { role: string; n: number; name: string; description?: string; file: string; kind?: string };
	const ROLES: Record<string, string> = {
		narratore: 'Narratore', dario: 'Dario', milo: 'Milo', kalyna: 'Kalyna', fleur: 'Fleur', tomas: 'Tomás',
		romy: 'Romy', esmee: 'Esmee', lup: 'Lup', _donna: 'Adulta (donna)', _uomo: 'Adulto (uomo)'
	};
	let voci = $state<Voce[]>([]);
	let errore = $state('');
	onMount(async () => {
		try {
			const r = await fetch('/audio/prova/en/voci.json', { cache: 'no-store' });
			if (r.ok) voci = await r.json();
			else errore = 'Le voci inglesi sono in preparazione: ricarica fra qualche minuto.';
		} catch {
			errore = 'Le voci inglesi sono in preparazione: ricarica fra qualche minuto.';
		}
	});
	const src = (f: string) => (f.startsWith('/') ? f : `/audio/prova/en/${f.split(/[\\/]/).pop()}`);
</script>

<svelte:head><title>Paroloop · Prova voci</title></svelte:head>

<h1>Prova voci</h1>

<h2>🇷🇺 Russo: lettura con «regia» (Eleven v4) o vecchia</h2>
<p class="small">Volume 1, stesse pagine: ascolta e dimmi quale preferisci.</p>
{#each [['04', 'Pagine 4–5'], ['08', 'Pagine 8–9']] as [p, t] (p)}
	<div class="pair">
		<strong>{t}</strong>
		<div class="v">Vecchia <audio controls preload="none" src={`/audio/prova/v1_${p}_vecchia.mp3`}></audio></div>
		<div class="v">Con regia <audio controls preload="none" src={`/audio/prova/v1_${p}_v4.mp3`}></audio></div>
	</div>
{/each}

<h2>🇬🇧 Inglese: 3 voci britanniche per personaggio</h2>
<p class="small">Frase di prova: «What's that? It's a piece of the map!». Scegli un numero per ogni personaggio (es. Dario 2).</p>
{#if errore}<p>{errore}</p>{/if}
{#each Object.keys(ROLES) as r (r)}
	{@const vs = voci.filter((v) => v.role === r)}
	{#if vs.length}
		<div class="pair">
			<strong>{ROLES[r]}</strong>
			{#each vs as v (v.n)}
				<div class="v">{v.n}. {v.name}{#if v.kind === 'anteprima'} <small>(anteprima)</small>{/if}
					<audio controls preload="none" src={src(v.file)}></audio>
				</div>
			{/each}
		</div>
	{/if}
{/each}

<style>
	h1 { font-size: 1.5rem; }
	h2 { font-size: 1.15rem; margin-top: 1.4rem; }
	.small { color: #6b7280; font-size: 0.9rem; }
	.pair { background: white; border-radius: 14px; padding: 0.7rem 0.9rem; margin: 0.6rem 0; display: grid; gap: 0.4rem; box-shadow: 0 1px 3px rgb(0 0 0 / 0.08); }
	.v { display: grid; gap: 0.2rem; font-size: 0.9rem; }
	audio { width: 100%; }
</style>
