/** «I suoni dell'inglese»: pagine gratuite e indicizzabili (come l'alfabeto russo). Dati: tools/build_suoni_en.py */
import data from '../../content/en-it/suoni.json';
export type SoundEx = { en: string; tr: string; it: string; img?: string };
export type Sound = { slug: string; ipa: string; group: string; ours: string; how: string; spell: string; ex: SoundEx[]; pairs: string[][] };
export const sounds = data.sounds as Sound[];
export const SOUND_GROUPS = data.groups as Record<string, { label: string; color: string }>;
