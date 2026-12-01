/**
 * Data Service Layer — Registrations, Competition Settings, and CSV Export
 */
(function (global) {
    "use strict";

    /**
     * Submit a public student registration via secure Supabase RPC.
     */
    async function submitRegistration(payload) {
        const client = global.LECSupabase.getClient();
        if (!client) {
            throw new Error("BACKEND_NOT_CONFIGURED");
        }

        const { data, error } = await client.rpc("submit_lec_registration", {
            p_full_name: payload.fullName,
            p_dob: payload.dob,
            p_current_class: Number(payload.currentClass),
            p_school_name: payload.schoolName,
            p_student_phone: payload.studentPhone,
            p_parent_phone: payload.parentPhone,
            p_email: payload.email || null,
            p_city_area: payload.cityArea,
            p_exam_preference: payload.examPreference,
            p_existing_lakshya: payload.existingLakshya === "Yes"
        });

        if (error) {
            if (error.code === "23505") {
                const dupErr = new Error(
                    "A registration with this student name, date of birth, and mobile number already exists for this edition."
                );
                dupErr.code = "DUPLICATE_REGISTRATION";
                throw dupErr;
            }
            throw new Error(error.message || "Unable to complete registration. Please try again.");
        }

        return data;
    }

    /**
     * Fetch public competition settings (safe for both public site and admin).
     */
    async function fetchPublicSettings() {
        const client = global.LECSupabase.getClient();
        if (!client) return null;

        const { data, error } = await client
            .from("competition_settings")
            .select("*")
            .eq("id", "default")
            .maybeSingle();

        if (error) {
            console.warn("Could not load remote competition_settings:", error.message);
            return null;
        }
        return data;
    }

    /**
     * Admin: Fetch all registrations ordered by newest first.
     */
    async function fetchAllRegistrations() {
        const client = global.LECSupabase.getClient();
        if (!client) throw new Error("Supabase not configured.");

        const { data, error } = await client
            .from("registrations")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) throw new Error(error.message);
        return data || [];
    }

    /**
     * Admin: Update registration status and/or internal admin notes.
     */
    async function updateRegistration(id, updates) {
        const client = global.LECSupabase.getClient();
        if (!client) throw new Error("Supabase not configured.");

        const allowed = {};
        if (typeof updates.status === "string") allowed.status = updates.status;
        if (typeof updates.admin_notes === "string") allowed.admin_notes = updates.admin_notes;

        const { data, error } = await client
            .from("registrations")
            .update(allowed)
            .eq("id", id)
            .select()
            .single();

        if (error) throw new Error(error.message);
        return data;
    }

    /**
     * Admin: Save competition settings.
     */
    async function saveCompetitionSettings(settings) {
        const client = global.LECSupabase.getClient();
        if (!client) throw new Error("Supabase not configured.");

        const { data, error } = await client
            .from("competition_settings")
            .upsert({
                id: "default",
                ...settings
            })
            .select()
            .single();

        if (error) throw new Error(error.message);
        return data;
    }

    /**
     * Escape a single CSV cell per RFC 4180 and neutralize formula injection.
     */
    function escapeCsvCell(val) {
        let str = val === null || val === undefined ? "" : String(val);
        if (/^[=+\-@\t\r]/.test(str)) {
            str = `'${str}`;
        }
        if (/[",\r\n]/.test(str)) {
            return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
    }

    /**
     * Generate and trigger download of a CSV file for given registration rows.
     */
    function exportRegistrationsCsv(rows, filenamePrefix = "lec-2027-registrations") {
        const headers = [
            "Registration ID",
            "Edition",
            "Full Name",
            "Date of Birth",
            "Class",
            "School Name",
            "Student Phone",
            "Parent Phone",
            "Email",
            "City / Area",
            "Exam Preference",
            "Lakshya Student",
            "Status",
            "Admin Notes",
            "Registered At"
        ];

        const lines = [headers.map(escapeCsvCell).join(",")];

        rows.forEach((r) => {
            lines.push(
                [
                    r.registration_id,
                    r.edition,
                    r.full_name,
                    r.dob,
                    `Class ${r.current_class}`,
                    r.school_name,
                    r.student_phone,
                    r.parent_phone,
                    r.email || "",
                    r.city_area,
                    r.exam_preference,
                    r.existing_lakshya ? "Yes" : "No",
                    r.status,
                    r.admin_notes || "",
                    r.created_at
                ]
                    .map(escapeCsvCell)
                    .join(",")
            );
        });

        const csvContent = "\uFEFF" + lines.join("\r\n");
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const dateStamp = new Date().toISOString().slice(0, 10);

        const link = document.createElement("a");
        link.href = url;
        link.download = `${filenamePrefix}-${dateStamp}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    global.LECDataService = {
        submitRegistration,
        fetchPublicSettings,
        fetchAllRegistrations,
        updateRegistration,
        saveCompetitionSettings,
        exportRegistrationsCsv
    };
})(window);
