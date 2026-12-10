/** Legge i dati del percorso dal repository (cartella content/ del portale), solo in fase di build. */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
const root = resolve(process.cwd(), '../content/ru-it');
const json = (f: string) => JSON.parse(readFileSync(resolve(root, f), 'utf8'));
export type Line = { n: number; speaker: string; speaker_label: string; ru: string; tr: string; it: string };
export type Spread = { slug: string; pages: number[]; refrain: { ru: string; tr: string; it: string }; lines: Line[] };
export const volumeText = (n: number): { title_it: string; spreads: Spread[] } => json(`volumes/v${n}.json`);
export type Word = { concept: string; ru: string; tr: string; it: string; book_vol: number | null; img: string; cat: string };
export const lexicon = (): { words: Word[] } => json('lessico.json');
export const bookWords = (n: number) => lexicon().words.filter((w) => w.book_vol === n);
