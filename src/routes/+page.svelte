<script lang="ts">
	import { a1Units, volumes } from '#lib/content';
</script>

<h1>La collana dell'isola</h1>
<p class="lead">Scegli un volume: ascolta le pagine e gioca con le carte parola.</p>

<ul class="vols">
	{#each volumes as v (v.volume)}
		<li>
			<span class="num">{v.volume}</span>
			<div>
				<strong>{v.title_it ?? `Volume ${v.volume}`}</strong>
				<div class="links">
					<a href={`/r/${v.volume}/04`}>Leggi e ascolta</a>
					<a href={`/carte/${v.volume}`}>Carte parola</a>
				</div>
			</div>
		</li>
	{/each}
</ul>

<h2 class="a1">Verso A1</h2>
<p class="lead">Dopo ogni libro, le parole in più per arrivare al livello A1.</p>
<div class="a1links">
	{#each a1Units as u (u.unit)}
		<a href={`/a1/${u.unit}`}>{u.unit} · {u.title_it}</a>
	{/each}
</div>

<style>
	h2.a1 {
		font-size: 1.2rem;
		margin: 1.5rem 0 0.3rem;
	}
	.a1links {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	.a1links a {
		background: white;
		border-radius: 999px;
		padding: 0.4rem 0.8rem;
		text-decoration: none;
		font-weight: 600;
		box-shadow: 0 1px 3px rgb(0 0 0 / 0.08);
	}
	h1 {
		font-size: 1.5rem;
		margin: 0.5rem 0;
	}
	.lead {
		color: #4b5563;
	}
	.vols {
		list-style: none;
		padding: 0;
		display: grid;
		gap: 0.75rem;
	}
	.vols li {
		display: flex;
		gap: 0.9rem;
		align-items: center;
		background: white;
		border-radius: 16px;
		padding: 0.9rem 1rem;
		box-shadow: 0 1px 3px rgb(0 0 0 / 0.08);
	}
	.num {
		flex: none;
		width: 2.6rem;
		height: 2.6rem;
		border-radius: 50%;
		background: #1f6f8b;
		color: white;
		display: grid;
		place-items: center;
		font-weight: 800;
		font-size: 1.2rem;
	}
	.links {
		display: flex;
		gap: 1rem;
		margin-top: 0.3rem;
		font-size: 0.95rem;
	}
</style>
