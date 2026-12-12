import { letters } from '#lib/alphabet';
import { SITE } from '#lib/site';
import { SEO_PAGES } from '../../lib/seo/pagine';
import { sounds } from '#lib/suoni';
import { soundsIt } from '#lib/suoniIt';

export const prerender = true;

export function GET() {
	const urls = ['/', ...SEO_PAGES.map((p) => p.path), '/it-ru', '/it-ru/alfabeto', '/it-ru/alfabeto/gioco', '/it-ru/alfabeto/leggi', ...letters.map((l) => `/it-ru/alfabeto/${l.slug}`), '/it-en', '/it-en/percorso', '/it-en/suoni', ...sounds.map((s) => `/it-en/suoni/${s.slug}`),
		...(['ru', 'en'] as const).flatMap((l) => [`/${l}-it`, `/${l}-it/suoni`, `/${l}-it/suoni/leggi`, ...soundsIt(l).map((s) => `/${l}-it/suoni/${s.slug}`)])];
	const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
		.map((u) => `  <url><loc>${SITE}${u}</loc></url>`)
		.join('\n')}\n</urlset>\n`;
	return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
