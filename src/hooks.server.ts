// Lingua della pagina già nell'HTML generato (prima era sempre «it»): conta per Google e per gli assistenti AI.
// /en-it… è spiegato in inglese, /ru-it… in russo; tutto il resto in italiano.
type Resolve = (event: unknown, opts?: { transformPageChunk?: (x: { html: string }) => string }) => Response | Promise<Response>;

const langOf = (path: string) => (/^\/en-it(\/|$)/.test(path) ? 'en' : /^\/ru-it(\/|$)/.test(path) ? 'ru' : 'it');

export const handle = async ({ event, resolve }: { event: { url: URL }; resolve: Resolve }) => {
	const lang = langOf(event.url.pathname);
	if (lang === 'it') return resolve(event);
	return resolve(event, { transformPageChunk: ({ html }) => html.replace('<html lang="it">', `<html lang="${lang}">`) });
};
