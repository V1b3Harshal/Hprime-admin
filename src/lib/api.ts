import { supabase } from './supabase';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:3000';

export const api = {
    async fetch(endpoint: string, options: RequestInit = {}) {
        const { data: { session } } = await supabase.auth.getSession();
        
        const headers = new Headers(options.headers);
        
        if (!(options.body instanceof FormData)) {
            if (options.body || ['POST', 'PUT', 'PATCH'].includes(options.method || '')) {
                headers.set('Content-Type', 'application/json');
                if (!options.body) {
                    options.body = JSON.stringify({});
                }
            } else if (options.method === 'DELETE' && options.body) {
                headers.set('Content-Type', 'application/json');
            }
        }
        
        if (session?.access_token) {
            headers.set('Authorization', `Bearer ${session.access_token}`);
        }

        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`API Error ${response.status}: ${errorText}`);
        }

        return response.json();
    }
};
