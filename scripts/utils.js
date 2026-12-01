/**
 * Shared DOM, formatting, and prototype localStorage utilities for LEC 2027.
 */
(function (global) {
    "use strict";

    const STORAGE_KEY = "lec_2027_prototype_registrations";
    const ACTIVE_CANDIDATE_KEY = "lec_2027_active_candidate";
    const ATTEMPTS_KEY = "lec_2027_demo_attempts";

    const LECUtils = {
        qs(selector, scope = document) {
            return scope.querySelector(selector);
        },

        qsa(selector, scope = document) {
            return Array.from(scope.querySelectorAll(selector));
        },

        escapeHtml(str) {
            if (str === null || str === undefined) return "";
            return String(str)
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#39;");
        },

        padZero(num) {
            return String(num).padStart(2, "0");
        },

        generateMockRegistrationId(studentClass) {
            const cls = String(studentClass || "00").padStart(2, "0");
            const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
            let token = "";
            for (let i = 0; i < 4; i++) {
                token += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            return `DEMO-LEC27-C${cls}-${token}`;
        },

        getSavedRegistrations() {
            try {
                const raw = localStorage.getItem(STORAGE_KEY);
                return raw ? JSON.parse(raw) : [];
            } catch (err) {
                return [];
            }
        },

        saveRegistration(record) {
            try {
                const list = this.getSavedRegistrations();
                list.unshift(record);
                localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
                localStorage.setItem(ACTIVE_CANDIDATE_KEY, JSON.stringify(record));
                return true;
            } catch (err) {
                return false;
            }
        },

        getActiveCandidate() {
            try {
                const raw = localStorage.getItem(ACTIVE_CANDIDATE_KEY);
                return raw ? JSON.parse(raw) : null;
            } catch (err) {
                return null;
            }
        },

        setActiveCandidate(record) {
            try {
                localStorage.setItem(ACTIVE_CANDIDATE_KEY, JSON.stringify(record));
                return true;
            } catch (err) {
                return false;
            }
        },

        getDemoAttempts() {
            try {
                const raw = localStorage.getItem(ATTEMPTS_KEY);
                return raw ? JSON.parse(raw) : [];
            } catch (err) {
                return [];
            }
        },

        saveDemoAttempt(attempt) {
            try {
                const list = this.getDemoAttempts();
                list.unshift(attempt);
                localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(list));
                return true;
            } catch (err) {
                return false;
            }
        },

        clearSavedRegistrations() {
            try {
                localStorage.removeItem(STORAGE_KEY);
                localStorage.removeItem(ACTIVE_CANDIDATE_KEY);
                return true;
            } catch (err) {
                return false;
            }
        },

        formatDateDisplay(isoDateStr) {
            if (!isoDateStr) return "—";
            const parts = isoDateStr.split("-");
            if (parts.length !== 3) return isoDateStr;
            const months = [
                "Jan", "Feb", "Mar", "Apr", "May", "Jun",
                "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
            ];
            const monthIdx = parseInt(parts[1], 10) - 1;
            const monthName = months[monthIdx] || parts[1];
            return `${parts[2]} ${monthName} ${parts[0]}`;
        },

        formatDuration(totalSeconds) {
            const secs = Math.max(0, Math.floor(totalSeconds));
            const m = Math.floor(secs / 60);
            const s = secs % 60;
            return `${this.padZero(m)}m ${this.padZero(s)}s`;
        },

        prefersReducedMotion() {
            return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        }
    };

    global.LECUtils = LECUtils;
})(window);
