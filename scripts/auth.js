/**
 * Admin Authentication & Authorization Module (Supabase Auth + admin_users RLS)
 */
(function (global) {
    "use strict";

    async function verifyAdminRecord(client, user) {
        if (!user) return { isAdmin: false, error: "No active session." };

        const { data, error } = await client
            .from("admin_users")
            .select("user_id, email, role")
            .eq("user_id", user.id)
            .maybeSingle();

        if (error) {
            return { isAdmin: false, error: error.message };
        }

        if (!data) {
            return {
                isAdmin: false,
                error: "Access denied. This account is not authorized as an LEC administrator."
            };
        }

        return { isAdmin: true, admin: data };
    }

    async function getAuthorizedSession() {
        const client = global.LECSupabase.getClient();
        if (!client) {
            return { configured: false, session: null, admin: null };
        }

        const { data: sessionData, error: sessionErr } = await client.auth.getSession();
        if (sessionErr || !sessionData || !sessionData.session) {
            return { configured: true, session: null, admin: null };
        }

        const check = await verifyAdminRecord(client, sessionData.session.user);
        if (!check.isAdmin) {
            await client.auth.signOut();
            return {
                configured: true,
                session: null,
                admin: null,
                authError: check.error
            };
        }

        return {
            configured: true,
            session: sessionData.session,
            admin: check.admin
        };
    }

    async function signIn(email, password) {
        const client = global.LECSupabase.getClient();
        if (!client) {
            throw new Error("Supabase is not configured. Add your project URL and Anon Key in scripts/supabase-config.js.");
        }

        const { data, error } = await client.auth.signInWithPassword({
            email: email.trim(),
            password
        });

        if (error) {
            throw new Error(error.message || "Invalid login credentials.");
        }

        const check = await verifyAdminRecord(client, data.user);
        if (!check.isAdmin) {
            await client.auth.signOut();
            throw new Error(check.error || "Unauthorized administrator account.");
        }

        return {
            session: data.session,
            admin: check.admin
        };
    }

    async function signOut() {
        const client = global.LECSupabase.getClient();
        if (!client) return;
        await client.auth.signOut();
    }

    global.LECAuth = {
        getAuthorizedSession,
        signIn,
        signOut
    };
})(window);
