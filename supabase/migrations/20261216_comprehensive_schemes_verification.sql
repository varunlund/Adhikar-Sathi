-- ==============================================================================
-- ADHIKAAR SAATHI - Comprehensive PostgreSQL Schema Migration
-- Target Database: PostgreSQL 15+ (Supabase / Cloud SQL compatible)
-- Covers: Full Part 3 Scheme Fields, Cross-Portal Deduplication, 36 State/UT
--         Coverage, Automated Verification Engine, Pending Review Queue,
--         Versioned Change History, and Strict Row Level Security (RLS).
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- 1. GOVERNMENT DATA SOURCES REGISTRY
CREATE TABLE IF NOT EXISTS public.scheme_sources (
    id TEXT PRIMARY KEY,
    source_name TEXT NOT NULL,
    portal_url TEXT NOT NULL,
    docs_url TEXT,
    connector_type TEXT NOT NULL CHECK (connector_type IN (
        'REST_API', 'JSON', 'CSV', 'XML', 'DOWNLOADABLE_DATASET', 'OFFICIAL_NOTIFICATION'
    )),
    requires_authorization BOOLEAN NOT NULL DEFAULT false,
    is_authorized BOOLEAN NOT NULL DEFAULT false,
    data_license TEXT,
    terms_notes TEXT,
    rate_limit_policy TEXT,
    last_sync_at TIMESTAMPTZ,
    last_sync_status TEXT NOT NULL DEFAULT 'idle' CHECK (
        last_sync_status IN ('idle', 'success', 'awaiting_authorization', 'error')
    ),
    last_error TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2. COMPLETE GOVERNMENT SCHEMES TABLE (PART 3)
CREATE TABLE IF NOT EXISTS public.schemes (
    id TEXT PRIMARY KEY,
    scheme_name TEXT NOT NULL,
    alternative_names TEXT[] DEFAULT '{}',
    hindi_name TEXT,
    scheme_description TEXT NOT NULL,
    simplified_description TEXT,
    government_level TEXT NOT NULL CHECK (government_level IN ('Central', 'State', 'UT')),
    applicable_state_ut TEXT,
    district_applicability TEXT[] DEFAULT NULL,
    ministry TEXT NOT NULL,
    department TEXT,
    scheme_category TEXT NOT NULL,
    target_beneficiaries TEXT,
    gender_applicability TEXT[] DEFAULT NULL,
    age_min INT,
    age_max INT,
    income_eligibility_inr NUMERIC(14, 2),
    educational_qualifications TEXT[] DEFAULT NULL,
    occupation_requirements TEXT[] DEFAULT NULL,
    caste_category_eligibility TEXT[] DEFAULT NULL,
    disability_eligibility JSONB DEFAULT NULL,
    benefits_offered TEXT NOT NULL,
    financial_assistance_amount TEXT,
    application_procedure TEXT[] NOT NULL DEFAULT '{}',
    required_documents TEXT[] NOT NULL DEFAULT '{}',
    application_opening_date DATE,
    application_closing_date DATE,
    official_application_url TEXT NOT NULL,
    official_information_url TEXT,
    official_source_name TEXT,
    source_url TEXT NOT NULL,
    data_license TEXT,
    rules JSONB NOT NULL DEFAULT '{}'::jsonb,
    tags TEXT[] NOT NULL DEFAULT '{}',
    last_source_checked_date TIMESTAMPTZ,
    last_content_verification_date TIMESTAMPTZ,
    last_successful_sync_date TIMESTAMPTZ,
    verification_status TEXT NOT NULL DEFAULT 'Verified' CHECK (
        verification_status IN (
            'Verified',
            'Update Detected',
            'Pending Review',
            'Verification Failed',
            'Stale',
            'Discontinued',
            'Temporarily Unavailable'
        )
    ),
    scheme_operational_status TEXT NOT NULL DEFAULT 'Active' CHECK (
        scheme_operational_status IN ('Active', 'Discontinued', 'Suspended', 'Upcoming')
    ),
    data_version INT NOT NULL DEFAULT 1,
    content_hash TEXT,
    change_history JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_schemes_v2_level ON public.schemes(government_level);
CREATE INDEX IF NOT EXISTS idx_schemes_v2_state_ut ON public.schemes(applicable_state_ut);
CREATE INDEX IF NOT EXISTS idx_schemes_v2_category ON public.schemes(scheme_category);
CREATE INDEX IF NOT EXISTS idx_schemes_v2_verif_status ON public.schemes(verification_status);
CREATE INDEX IF NOT EXISTS idx_schemes_v2_op_status ON public.schemes(scheme_operational_status);
CREATE INDEX IF NOT EXISTS idx_schemes_v2_tags_gin ON public.schemes USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_schemes_v2_name_trgm ON public.schemes USING GIN(scheme_name gin_trgm_ops);

-- 3. CROSS-PORTAL OFFICIAL REFERENCES (DEDUPLICATION MAPPING)
CREATE TABLE IF NOT EXISTS public.scheme_source_references (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    scheme_id TEXT NOT NULL REFERENCES public.schemes(id) ON DELETE CASCADE,
    source_id TEXT REFERENCES public.scheme_sources(id) ON DELETE SET NULL,
    source_name TEXT NOT NULL,
    source_url TEXT NOT NULL,
    external_source_id TEXT,
    raw_content_hash TEXT,
    last_checked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT unique_scheme_source_url UNIQUE (scheme_id, source_url)
);

-- 4. 36 STATES AND UNION TERRITORIES COVERAGE TRACKER
CREATE TABLE IF NOT EXISTS public.state_ut_coverage (
    code TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    jurisdiction_type TEXT NOT NULL CHECK (jurisdiction_type IN ('State', 'UT')),
    official_portal_url TEXT NOT NULL,
    authorized_source_name TEXT NOT NULL,
    source_check_status TEXT NOT NULL DEFAULT 'seed_verified' CHECK (
        source_check_status IN ('seed_verified', 'api_authorization_pending', 'partial_coverage')
    ),
    is_complete_coverage BOOLEAN NOT NULL DEFAULT false,
    scheme_count INT NOT NULL DEFAULT 0,
    last_checked_at TIMESTAMPTZ,
    notes TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 5. PENDING SCHEME CHANGES (NO SILENT OVERWRITE POLICY)
CREATE TABLE IF NOT EXISTS public.scheme_pending_changes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    scheme_id TEXT NOT NULL REFERENCES public.schemes(id) ON DELETE CASCADE,
    source_name TEXT NOT NULL,
    source_url TEXT NOT NULL,
    detected_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    previous_hash TEXT,
    new_hash TEXT NOT NULL,
    changed_fields TEXT[] NOT NULL DEFAULT '{}',
    previous_values JSONB NOT NULL DEFAULT '{}'::jsonb,
    proposed_values JSONB NOT NULL DEFAULT '{}'::jsonb,
    reason TEXT,
    review_status TEXT NOT NULL DEFAULT 'pending' CHECK (
        review_status IN ('pending', 'approved', 'rejected')
    ),
    reviewed_by TEXT,
    reviewed_at TIMESTAMPTZ,
    review_notes TEXT
);

CREATE INDEX IF NOT EXISTS idx_pending_changes_status ON public.scheme_pending_changes(review_status);

-- 6. VERSIONED SCHEME AUDIT HISTORY
CREATE TABLE IF NOT EXISTS public.scheme_change_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    scheme_id TEXT NOT NULL REFERENCES public.schemes(id) ON DELETE CASCADE,
    data_version INT NOT NULL,
    snapshot JSONB NOT NULL,
    change_summary TEXT,
    source_url TEXT,
    recorded_by TEXT,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 7. AUTOMATED VERIFICATION RUNS LOG
CREATE TABLE IF NOT EXISTS public.verification_runs (
    run_id TEXT PRIMARY KEY,
    schedule_tier TEXT NOT NULL CHECK (schedule_tier IN ('daily', 'weekly', 'monthly', 'manual')),
    started_at TIMESTAMPTZ NOT NULL,
    completed_at TIMESTAMPTZ,
    total_checked INT NOT NULL DEFAULT 0,
    verified_count INT NOT NULL DEFAULT 0,
    update_detected_count INT NOT NULL DEFAULT 0,
    pending_review_count INT NOT NULL DEFAULT 0,
    failed_count INT NOT NULL DEFAULT 0,
    temporarily_unavailable_count INT NOT NULL DEFAULT 0,
    stale_count INT NOT NULL DEFAULT 0,
    discontinued_count INT NOT NULL DEFAULT 0
);

-- 8. ROW LEVEL SECURITY (PRESERVE PUBLIC TRANSPARENCY + STRICT SERVER-ONLY WRITES)
ALTER TABLE public.schemes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.state_ut_coverage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheme_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheme_source_references ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheme_pending_changes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheme_change_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_runs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public schemes viewable" ON public.schemes;
CREATE POLICY "Public schemes viewable"
ON public.schemes FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Public coverage viewable" ON public.state_ut_coverage;
CREATE POLICY "Public coverage viewable"
ON public.state_ut_coverage FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Public sources viewable" ON public.scheme_sources;
CREATE POLICY "Public sources viewable"
ON public.scheme_sources FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Public source references viewable" ON public.scheme_source_references;
CREATE POLICY "Public source references viewable"
ON public.scheme_source_references FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Public change history viewable" ON public.scheme_change_history;
CREATE POLICY "Public change history viewable"
ON public.scheme_change_history FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Public verification runs viewable" ON public.verification_runs;
CREATE POLICY "Public verification runs viewable"
ON public.verification_runs FOR SELECT
USING (true);
-- Note: scheme_pending_changes intentionally has NO public SELECT/INSERT/UPDATE/DELETE policies;
-- only trusted server-side operations using SUPABASE_SERVICE_ROLE_KEY may access or mutate it.
