import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter({ pages: 'build', fallback: '404.html' }),
			prerender: {
				entries: ['*'],
				// #frase e #ru/#en (abbonamento) stanno dietro l'accesso (LoginGate): nella pagina prerenderizzata non c'è ancora, nel browser sì
				handleMissingId: ({ id, message }) => {
					if (!['frase', 'ru', 'en'].includes(id)) throw new Error(`${message} [${id}]`);
				}
			}
		})
	]
});
