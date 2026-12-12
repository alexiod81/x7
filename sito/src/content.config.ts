import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Filoni del blog (vedi blog/calendario.csv). */
export const CLUSTERS = {
  'bilinguismo-famiglia': 'Bilinguismo in famiglia',
  'bambini-lingue': 'Bambini e lingue',
  'famiglie-multilingui': 'Famiglie multilingui',
  'metodo-pratico': 'Metodo pratico',
  'adulti-da-zero': 'Adulti da zero',
  'russo-pratico': 'Russo pratico',
  'inglese-pratico': 'Inglese pratico',
  'inglese-famiglia': 'Inglese in famiglia'
} as const;

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string().max(80),
    description: z.string().min(70).max(170),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    cluster: z.enum(Object.keys(CLUSTERS) as [keyof typeof CLUSTERS, ...(keyof typeof CLUSTERS)[]]),
    keyword: z.string(),
    hero: z.enum(['dario', 'kalyna', 'milo', 'fleur', 'tomas', 'romy', 'esmee']),
    faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
    sources: z.array(z.object({ title: z.string(), url: z.string().url() })).min(1),
    draft: z.boolean().default(false)
  })
});
export const collections = { blog };
