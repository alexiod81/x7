/** Indici pubblici del percorso e delle basi dei corsi di italiano (le schede complete le dà il Worker agli abbonati). */
import pru from '../../content/it-ru/percorso_public.json';
import pen from '../../content/it-en/percorso_public.json';
import bru from '../../content/it-ru/basi_public.json';
import ben from '../../content/it-en/basi_public.json';
import type { UnitIndex } from '#lib/percorso';
import type { BasiIndex } from '#lib/basi';
import type { L } from '#lib/italiano';
export const unitsIt = (l: L) => (l === 'ru' ? pru : pen) as UnitIndex[];
export const basiIt = (l: L) => (l === 'ru' ? bru : ben) as BasiIndex[];
