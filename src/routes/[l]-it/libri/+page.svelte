<script lang="ts">
	import LibriView from '../../../lib/mappa/LibriView.svelte';
	import { bookVols, getVolume, type VolumeIt } from '#lib/italiano';
	import type { PairId } from '#lib/pairs';
	let { data } = $props();
	const l = $derived(data.l);
	let vols = $state<VolumeIt[]>([]);
	$effect(() => {
		void Promise.all(bookVols(l).map((v) => getVolume(l, v))).then((x) => (vols = x.filter(Boolean) as VolumeIt[]));
	});
	const books = $derived(vols.map((v) => ({ v: v.volume, title: v.title_it ?? '', sub: v.title_nat, readable: true, lang: 'it' })));
</script>

<svelte:head><title>Paroloop · {l === 'ru' ? 'Книги' : 'Books'}</title></svelte:head>
<LibriView t={`${l}-it` as PairId} {books} />
