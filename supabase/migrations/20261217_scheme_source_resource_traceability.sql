-- ==============================================================================
-- ADHIKAAR SAATHI — Additive Traceability Column for OGD Resource IDs
-- Safe, idempotent migration preserving existing data, tables, and RLS policies.
-- ==============================================================================

ALTER TABLE public.schemes
ADD COLUMN IF NOT EXISTS source_resource_id TEXT;

CREATE INDEX IF NOT EXISTS idx_schemes_source_resource_id
ON public.schemes(source_resource_id);
