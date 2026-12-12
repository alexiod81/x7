/** «I suoni dell'italiano» per chi parla russo o inglese: pagine gratuite e indicizzabili. Dati: tools/italiano/suoni_it.py */
import ru from '../../content/it-ru/suoni.json';
import en from '../../content/it-en/suoni.json';
import type { L } from '#lib/italiano';
export type SoundItEx = { it: string; tr: string; nat: string; img?: string; c?: string };
export type SoundIt = { slug: string; group: string; letters: string; ipa: string; how: string; trap?: string; ex: SoundItEx[]; pairs: string[][] };
type Data = { groups: Record<string, { label: string; color: string }>; sounds: SoundIt[] };
const D = { ru, en } as unknown as Record<L, Data>;
export const soundsIt = (l: L) => D[l].sounds;
export const groupsIt = (l: L) => D[l].groups;
