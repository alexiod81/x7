/** Preferenze di lettura, salvate solo su questo dispositivo. */
const KEY = 'x7.settings';

type Settings = { showTr: boolean; showIt: boolean };

function load(): Settings {
	if (typeof localStorage === 'undefined') return { showTr: true, showIt: true };
	try {
		return { showTr: true, showIt: true, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
	} catch {
		return { showTr: true, showIt: true };
	}
}

export const settings = $state<Settings>({ showTr: true, showIt: true });

export function initSettings() {
	Object.assign(settings, load());
}

export function saveSettings() {
	localStorage.setItem(KEY, JSON.stringify(settings));
}
