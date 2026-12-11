import { letters } from '#lib/alphabet';
import { SITE } from '#lib/site';
import { sounds } from '#lib/suoni';

export const prerender = true;

export function GET() {
	const urls = ['/', '/russo', '/alfabeto', '/alfabeto/gioco', ...letters.map((l) => `/alfabeto/${l.slug}`), '/en', '/en/percorso', '/en/suoni', ...sounds.map((s) => `/en/suoni/${s.slug}`)];
	const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
		.map((u) => `  <url><loc>${SITE}${u}</loc></url>`)
		.join('\n')}\n</urlset>\n`;
	return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
