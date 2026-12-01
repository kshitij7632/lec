-- ==========================================================================
-- Lakshya Excellence Challenge (LEC) 2027 — Supabase PostgreSQL Schema
-- Run this script in the Supabase SQL Editor (Dashboard -> SQL Editor).
-- ==========================================================================

-- 1. Extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 2. Admin Users Table (controls who has admin access via auth.uid())
CREATE TABLE IF NOT EXISTS public.admin_users (
    user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email text NOT NULL UNIQUE,
    role text NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
    created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Only authenticated admins can read their own admin record
DROP POLICY IF EXISTS "Admins can view own record" ON public.admin_users;
CREATE POLICY "Admins can view own record"
    ON public.admin_users
    FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

-- Helper function to check admin membership safely in RLS policies
CREATE OR REPLACE FUNCTION public.is_lec_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.admin_users
        WHERE user_id = auth.uid()
    );
$$;

REVOKE ALL ON FUNCTION public.is_lec_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_lec_admin() TO authenticated;

-- 3. Sequence for authoritative Registration IDs (e.g., LEC27-C10-0001)
CREATE SEQUENCE IF NOT EXISTS public.lec_registration_seq START WITH 1 INCREMENT BY 1;

-- 4. Registrations Table
CREATE TABLE IF NOT EXISTS public.registrations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    registration_id text NOT NULL UNIQUE,
    edition text NOT NULL DEFAULT '2027',
    full_name text NOT NULL CHECK (char_length(trim(full_name)) BETWEEN 2 AND 120),
    dob date NOT NULL CHECK (dob BETWEEN DATE '2004-01-01' AND DATE '2016-12-31'),
    current_class smallint NOT NULL CHECK (current_class BETWEEN 8 AND 12),
    school_name text NOT NULL CHECK (char_length(trim(school_name)) BETWEEN 2 AND 180),
    student_phone text NOT NULL CHECK (char_length(regexp_replace(student_phone, '\D', '', 'g')) BETWEEN 10 AND 12),
    parent_phone text NOT NULL CHECK (char_length(regexp_replace(parent_phone, '\D', '', 'g')) BETWEEN 10 AND 12),
    email text CHECK (email IS NULL OR email = '' OR email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
    city_area text NOT NULL CHECK (char_length(trim(city_area)) BETWEEN 2 AND 120),
    exam_preference text NOT NULL DEFAULT 'No Preference — Follow Official Mode',
    existing_lakshya boolean NOT NULL DEFAULT false,
    status text NOT NULL DEFAULT 'Registered' CHECK (status IN ('Registered', 'Verified', 'Approved', 'Cancelled')),
    admin_notes text NOT NULL DEFAULT '',
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for fast filtering, sorting & duplicate detection
CREATE INDEX IF NOT EXISTS idx_registrations_class ON public.registrations (current_class);
CREATE INDEX IF NOT EXISTS idx_registrations_status ON public.registrations (status);
CREATE INDEX IF NOT EXISTS idx_registrations_created_at ON public.registrations (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_registrations_reg_id ON public.registrations (registration_id);

-- Duplicate registration prevention (same student name + DOB + phone + edition)
CREATE UNIQUE INDEX IF NOT EXISTS idx_registrations_unique_candidate
    ON public.registrations (
        lower(trim(full_name)),
        dob,
        regexp_replace(student_phone, '\D', '', 'g'),
        edition
    );

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_registrations_updated_at ON public.registrations;
CREATE TRIGGER trg_registrations_updated_at
    BEFORE UPDATE ON public.registrations
    FOR EACH ROW
    EXECUTE FUNCTION public.touch_updated_at();

ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;

-- Strict RLS: Only authorized admins can SELECT, UPDATE, or DELETE student records.
-- Public (anon) has NO direct SELECT/UPDATE/DELETE access to student data.
DROP POLICY IF EXISTS "Admins can view all registrations" ON public.registrations;
CREATE POLICY "Admins can view all registrations"
    ON public.registrations
    FOR SELECT
    TO authenticated
    USING (public.is_lec_admin());

DROP POLICY IF EXISTS "Admins can update registrations" ON public.registrations;
CREATE POLICY "Admins can update registrations"
    ON public.registrations
    FOR UPDATE
    TO authenticated
    USING (public.is_lec_admin())
    WITH CHECK (public.is_lec_admin());

DROP POLICY IF EXISTS "Admins can delete registrations" ON public.registrations;
CREATE POLICY "Admins can delete registrations"
    ON public.registrations
    FOR DELETE
    TO authenticated
    USING (public.is_lec_admin());

-- 5. Secure Public Registration RPC (SECURITY DEFINER)
-- Validates inputs, generates authoritative unique Registration ID,
-- prevents exposing any other student rows to anon callers.
CREATE OR REPLACE FUNCTION public.submit_lec_registration(
    p_full_name text,
    p_dob date,
    p_current_class smallint,
    p_school_name text,
    p_student_phone text,
    p_parent_phone text,
    p_email text,
    p_city_area text,
    p_exam_preference text,
    p_existing_lakshya boolean
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_edition text;
    v_reg_open boolean;
    v_deadline timestamptz;
    v_eligible smallint[];
    v_seq bigint;
    v_reg_id text;
    v_clean_student_phone text;
    v_clean_parent_phone text;
    v_inserted_at timestamptz;
BEGIN
    -- Read active competition settings
    SELECT edition, registration_open, registration_deadline, eligible_classes
    INTO v_edition, v_reg_open, v_deadline, v_eligible
    FROM public.competition_settings
    WHERE id = 'default';

    v_edition := coalesce(v_edition, '2027');

    IF coalesce(v_reg_open, false) = false THEN
        RAISE EXCEPTION 'Registrations are currently closed.' USING ERRCODE = '42501';
    END IF;

    IF v_deadline IS NOT NULL AND now() > v_deadline THEN
        RAISE EXCEPTION 'The registration deadline has passed.' USING ERRCODE = '42501';
    END IF;

    -- Normalize phones
    v_clean_student_phone := regexp_replace(coalesce(p_student_phone, ''), '\D', '', 'g');
    v_clean_parent_phone := regexp_replace(coalesce(p_parent_phone, ''), '\D', '', 'g');

    -- Server-side validation
    IF char_length(trim(coalesce(p_full_name, ''))) NOT BETWEEN 2 AND 120 THEN
        RAISE EXCEPTION 'Full name must be between 2 and 120 characters.' USING ERRCODE = '22023';
    END IF;

    IF p_dob IS NULL OR p_dob < DATE '2004-01-01' OR p_dob > DATE '2016-12-31' THEN
        RAISE EXCEPTION 'Invalid date of birth for eligible classes.' USING ERRCODE = '22023';
    END IF;

    IF p_current_class NOT BETWEEN 8 AND 12 OR (v_eligible IS NOT NULL AND NOT (p_current_class = ANY(v_eligible))) THEN
        RAISE EXCEPTION 'Selected class is not eligible for this edition.' USING ERRCODE = '22023';
    END IF;

    IF char_length(trim(coalesce(p_school_name, ''))) NOT BETWEEN 2 AND 180 THEN
        RAISE EXCEPTION 'School name must be between 2 and 180 characters.' USING ERRCODE = '22023';
    END IF;

    IF char_length(trim(coalesce(p_city_area, ''))) NOT BETWEEN 2 AND 120 THEN
        RAISE EXCEPTION 'City / Area must be between 2 and 120 characters.' USING ERRCODE = '22023';
    END IF;

    IF char_length(v_clean_student_phone) NOT BETWEEN 10 AND 12 THEN
        RAISE EXCEPTION 'Student mobile number must be 10 to 12 digits.' USING ERRCODE = '22023';
    END IF;

    IF char_length(v_clean_parent_phone) NOT BETWEEN 10 AND 12 THEN
        RAISE EXCEPTION 'Parent mobile number must be 10 to 12 digits.' USING ERRCODE = '22023';
    END IF;

    -- Generate authoritative sequential ID: e.g. LEC27-C10-0001
    v_seq := nextval('public.lec_registration_seq');
    v_reg_id := 'LEC' || right(v_edition, 2) || '-C' || lpad(p_current_class::text, 2, '0') || '-' || lpad(v_seq::text, 4, '0');

    INSERT INTO public.registrations (
        registration_id,
        edition,
        full_name,
        dob,
        current_class,
        school_name,
        student_phone,
        parent_phone,
        email,
        city_area,
        exam_preference,
        existing_lakshya,
        status
    ) VALUES (
        v_reg_id,
        v_edition,
        trim(p_full_name),
        p_dob,
        p_current_class,
        trim(p_school_name),
        v_clean_student_phone,
        v_clean_parent_phone,
        nullif(trim(coalesce(p_email, '')), ''),
        trim(p_city_area),
        coalesce(nullif(trim(p_exam_preference), ''), 'No Preference — Follow Official Mode'),
        coalesce(p_existing_lakshya, false),
        'Registered'
    )
    RETURNING created_at INTO v_inserted_at;

    RETURN jsonb_build_object(
        'registration_id', v_reg_id,
        'status', 'Registered',
        'edition', v_edition,
        'created_at', v_inserted_at
    );
END;
$$;

-- Allow anon and authenticated users to invoke the registration RPC
REVOKE ALL ON FUNCTION public.submit_lec_registration(text, date, smallint, text, text, text, text, text, text, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_lec_registration(text, date, smallint, text, text, text, text, text, text, boolean) TO anon, authenticated;

-- 6. Competition Settings Table
CREATE TABLE IF NOT EXISTS public.competition_settings (
    id text PRIMARY KEY DEFAULT 'default',
    edition text NOT NULL DEFAULT '2027',
    registration_open boolean NOT NULL DEFAULT false,
    registration_deadline timestamptz,
    exam_date timestamptz,
    exam_duration text NOT NULL DEFAULT 'Coming Soon',
    exam_mode text NOT NULL DEFAULT 'To Be Announced',
    exam_centres jsonb NOT NULL DEFAULT '[]'::jsonb,
    scholarship_info text NOT NULL DEFAULT 'Details To Be Announced',
    prize_info text NOT NULL DEFAULT 'Details To Be Announced',
    eligible_classes smallint[] NOT NULL DEFAULT ARRAY[8, 9, 10, 11, 12]::smallint[],
    updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_settings_updated_at ON public.competition_settings;
CREATE TRIGGER trg_settings_updated_at
    BEFORE UPDATE ON public.competition_settings
    FOR EACH ROW
    EXECUTE FUNCTION public.touch_updated_at();

ALTER TABLE public.competition_settings ENABLE ROW LEVEL SECURITY;

-- Public can read competition settings (non-sensitive configuration)
DROP POLICY IF EXISTS "Public can read competition settings" ON public.competition_settings;
CREATE POLICY "Public can read competition settings"
    ON public.competition_settings
    FOR SELECT
    TO anon, authenticated
    USING (true);

-- Only admins can insert/update settings
DROP POLICY IF EXISTS "Admins can manage competition settings" ON public.competition_settings;
CREATE POLICY "Admins can manage competition settings"
    ON public.competition_settings
    FOR ALL
    TO authenticated
    USING (public.is_lec_admin())
    WITH CHECK (public.is_lec_admin());

-- Seed default settings row
INSERT INTO public.competition_settings (id, edition, registration_open)
VALUES ('default', '2027', false)
ON CONFLICT (id) DO NOTHING;
