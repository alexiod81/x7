// robots.txt generato con la build (12/12/2026): prima era un file fisso con i vecchi indirizzi (/alfabeto, /en/...)
// e bloccava le pagine pubbliche nuove (/it-ru/alfabeto, /it-en/suoni...). Deve restare allineato con isPublicPath in src/lib/site.ts.
import { SITE } from '#lib/site';
import { SEO_PAGES } from '../../lib/seo/pagine';

export const prerender = true;

export function GET() {
	const allow = [
		'/$', '/sitemap.xml', '/robots.txt', '/icon.svg', '/manifest.webmanifest',
		'/it-ru$', '/it-ru/alfabeto', '/it-en$', '/it-en/percorso$', '/it-en/suoni',
		'/ru-it$', '/en-it$', '/ru-it/suoni', '/en-it/suoni',
		// vecchi indirizzi: rimandano (301) ai nuovi, Google deve poterli leggere
		'/alfabeto', '/en$', '/en/percorso$', '/en/suoni',
		...SEO_PAGES.map((p) => p.path + '$'),
		'/audio/lettere/', '/audio/parole/', '/img/', '/_app/', '/fonts/'
	];
	const body = `User-agent: *\n${allow.map((a) => `Allow: ${a}`).join('\n')}\nDisallow: /\n\nSitemap: ${SITE}/sitemap.xml\n`;
	return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
