/** Preferenze di lettura, salvate solo su questo dispositivo. */
const KEY = 'x7.settings';

/** speed = velocità dell'audio (1 normale = predefinita, 0.75 lenta, 0.55 molto lenta; alessio 11/12: più differenza): rallenta senza cambiare la voce. */
type Settings = { showTr: boolean; showIt: boolean; speed: number; speedChosen?: boolean };
const DEF: Settings = { showTr: true, showIt: true, speed: 1 };
export const SPEEDS = [
	{ v: 1, label: 'Normale' },
	{ v: 0.75, label: 'Lenta' },
	{ v: 0.55, label: 'Molto lenta' }
];
/** Applica la velocità scelta a un elemento audio (il tono della voce resta uguale). */
export function applySpeed(a: HTMLAudioElement) {
	a.defaultPlaybackRate = settings.speed;
	a.playbackRate = settings.speed;
	a.preservesPitch = true;
}

function load(): Settings {
	if (typeof localStorage === 'undefined') return { ...DEF };
	try {
		const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}');
		// la velocità salvata vale solo se scelta col pulsante 🐢 (prima la predefinita era «lenta»)
		if (!saved.speedChosen) delete saved.speed;
		else if (saved.speed === 0.85) saved.speed = 0.75;
		else if (saved.speed === 0.7) saved.speed = 0.55;
		return { ...DEF, ...saved };
	} catch {
		return { ...DEF };
	}
}

export const settings = $state<Settings>({ ...DEF });

export function initSettings() {
	Object.assign(settings, load());
}

export function saveSettings() {
	localStorage.setItem(KEY, JSON.stringify(settings));
}
