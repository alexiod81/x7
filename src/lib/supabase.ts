import { createClient, type Session } from '@supabase/supabase-js';

// Chiave pubblica (anon): può stare nel codice, i dati sono protetti dalle regole RLS del database.
export const SUPABASE_URL = 'https://jpoqblikdjoofueohepp.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_88lQWS-ByXXo51K8xHwNYQ__5pMgWfz';

export const configured = !SUPABASE_URL.includes('PLACEHOLDER');

export const supabase = configured
	? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true, detectSessionInUrl: true } })
	: null;

export type { Session };
