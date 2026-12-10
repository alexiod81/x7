// Solo build (server): lessico completo per le pagine pubbliche dell'alfabeto.
// Non importare dal codice del browser: conterrebbe le parole riservate agli abbonati.
import full from '../../content/ru-it/lessico.json';
import esempi from '../../content/ru-it/alfabeto_esempi.json';
import type { Word } from '#lib/content';
import type { Letter } from '#lib/alphabet';

const byConcept = new Map((full.words as unknown as Word[]).map((w) => [w.concept, w]));

/** Parole d'esempio (scelte da tools/build_lexicon.py; il Worker ne serve l'audio anche senza abbonamento). */
export function examples(l: Letter): Word[] {
	return ((esempi as Record<string, string[]>)[l.slug] ?? []).map((c) => {
		const { concept, ru, tr, it, img, presenter } = byConcept.get(c)!;
		return { concept, ru, tr, it, img, presenter } as Word;
	});
}
