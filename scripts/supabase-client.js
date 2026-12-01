/**
 * Supabase Client Initialization & Configuration Check
 */
(function (global) {
    "use strict";

    let clientInstance = null;

    function getCredentials() {
        const cfg = global.LEC_SUPABASE_CONFIG || {};
        const url = (cfg.url || "").trim();
        const anonKey = (cfg.anonKey || "").trim();
        return { url, anonKey };
    }

    function isConfigured() {
        const { url, anonKey } = getCredentials();
        return Boolean(
            url &&
            anonKey &&
            url.startsWith("https://") &&
            !url.includes("your-project-id") &&
            !anonKey.includes("your-public-anon-key")
        );
    }

    function getClient() {
        if (clientInstance) return clientInstance;
        if (!isConfigured()) return null;

        if (!global.supabase || typeof global.supabase.createClient !== "function") {
            console.warn("Supabase JS SDK not loaded.");
            return null;
        }

        const { url, anonKey } = getCredentials();
        clientInstance = global.supabase.createClient(url, anonKey, {
            auth: {
                persistSession: true,
                autoRefreshToken: true,
                detectSessionInUrl: true
            }
        });
        return clientInstance;
    }

    global.LECSupabase = {
        isConfigured,
        getClient
    };
})(window);
