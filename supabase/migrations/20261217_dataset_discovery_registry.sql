-- ==============================================================================
-- ADHIKAAR SAATHI — Automated Government Dataset Discovery & Registry Schema
-- Target Database: PostgreSQL 15+ (Supabase compatible)
-- Covers: dataset_registry, dataset_discovery_runs, and strict Row Level Security.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.dataset_registry (
    dataset_id TEXT PRIMARY KEY,
    resource_id TEXT,
    dataset_name TEXT NOT NULL,
    description TEXT,
    department TEXT NOT NULL,
    government_level TEXT NOT NULL DEFAULT 'Central' CHECK (
        government_level IN ('Central', 'State', 'UT')
    ),
    state_or_ut TEXT NOT NULL DEFAULT 'All India',
    category TEXT NOT NULL,
    source_portal TEXT NOT NULL,
    source_url TEXT NOT NULL,
    api_endpoint TEXT,
    available_formats TEXT[] NOT NULL DEFAULT '{}',
    last_updated_at TIMESTAMPTZ,
    update_frequency TEXT,
    access_type TEXT NOT NULL DEFAULT 'portal_directory' CHECK (
        access_type IN ('public_api', 'authenticated_api', 'downloadable_dataset', 'portal_directory')
    ),
    api_available BOOLEAN NOT NULL DEFAULT false,
    requires_authentication BOOLEAN NOT NULL DEFAULT false,
    access_status TEXT NOT NULL DEFAULT 'endpoint_unreachable' CHECK (
        access_status IN (
            'accessible',
            'requires_authentication',
            'endpoint_unreachable',
            'http_error',
            'rate_limited',
            'format_unusable'
        )
    ),
    classification TEXT NOT NULL DEFAULT 'scheme_catalog' CHECK (
        classification IN ('scheme_catalog', 'statistical_reference', 'official_portal', 'irrelevant')
    ),
    license_info TEXT NOT NULL DEFAULT 'Government Open Data License - India (GODL)',
    relevance_score INT NOT NULL DEFAULT 0 CHECK (relevance_score >= 0 AND relevance_score <= 100),
    integration_status TEXT NOT NULL DEFAULT 'pending_approval' CHECK (
        integration_status IN (
            'integrated',
            'pending_approval',
            'awaiting_auth',
            'rejected',
            'failed',
            'statistical_reference_only'
        )
    ),
    failure_reason TEXT,
    records_sampled INT NOT NULL DEFAULT 0,
    records_imported INT NOT NULL DEFAULT 0,
    is_newly_discovered BOOLEAN NOT NULL DEFAULT false,
    discovered_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    last_checked_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    last_successful_sync TIMESTAMPTZ,
    reviewed_by TEXT,
    reviewed_at TIMESTAMPTZ,
    review_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_dataset_registry_resource_id ON public.dataset_registry(resource_id);
CREATE INDEX IF NOT EXISTS idx_dataset_registry_integration_status ON public.dataset_registry(integration_status);
CREATE INDEX IF NOT EXISTS idx_dataset_registry_access_status ON public.dataset_registry(access_status);
CREATE INDEX IF NOT EXISTS idx_dataset_registry_state ON public.dataset_registry(state_or_ut);
CREATE INDEX IF NOT EXISTS idx_dataset_registry_dept ON public.dataset_registry(department);

CREATE TABLE IF NOT EXISTS public.dataset_discovery_runs (
    run_id TEXT PRIMARY KEY,
    schedule_tier TEXT NOT NULL CHECK (schedule_tier IN ('daily', 'weekly', 'monthly', 'manual')),
    started_at TIMESTAMPTZ NOT NULL,
    completed_at TIMESTAMPTZ NOT NULL,
    total_discovered INT NOT NULL DEFAULT 0,
    relevant_count INT NOT NULL DEFAULT 0,
    newly_discovered_count INT NOT NULL DEFAULT 0,
    integrated_count INT NOT NULL DEFAULT 0,
    pending_count INT NOT NULL DEFAULT 0,
    auth_required_count INT NOT NULL DEFAULT 0,
    failed_count INT NOT NULL DEFAULT 0,
    notes TEXT
);

-- Enable Row Level Security (public read-only transparency, service_role-only mutations)
ALTER TABLE public.dataset_registry ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dataset_discovery_runs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public dataset registry viewable" ON public.dataset_registry;
CREATE POLICY "Public dataset registry viewable"
ON public.dataset_registry FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Public discovery runs viewable" ON public.dataset_discovery_runs;
CREATE POLICY "Public discovery runs viewable"
ON public.dataset_discovery_runs FOR SELECT
USING (true);
