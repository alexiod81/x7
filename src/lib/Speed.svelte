<script lang="ts">
	import { t } from '#lib/i18n.svelte';
	// Velocità dell'audio (pagine, carte, alfabeto): rallenta senza cambiare il tono della voce.
	import { settings, saveSettings, SPEEDS } from '#lib/settings.svelte';
	let { onchange }: { onchange?: () => void } = $props();
	const cur = $derived(SPEEDS.find((s) => s.v === settings.speed) ?? SPEEDS[0]);
	function next() {
		const i = SPEEDS.findIndex((s) => s.v === settings.speed);
		settings.speed = SPEEDS[(i + 1) % SPEEDS.length].v;
		settings.speedChosen = true;
		saveSettings();
		onchange?.();
	}
</script>

<button type="button" class="speed" onclick={next} title={t('speed.title')}>{cur.v < 1 ? '🐢' : '🐇'} {t('speed.btn')}: {t(`speed.${cur.v}` as 'speed.1')}</button>

<style>
	.speed { border: 2px solid var(--ink, #1f2937); background: white; border-radius: 999px; padding: 0.25rem 0.7rem; font: inherit; font-size: 0.85rem; font-weight: 700; cursor: pointer; }
</style>
