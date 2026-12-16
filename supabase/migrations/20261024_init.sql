-- ==============================================================================
-- ADHIKAAR SAATHI - PostgreSQL Schema Migration for Supabase
-- Target Database: PostgreSQL 15+ (Supabase)
-- Includes: Schemes, Profiles, Saved Schemes, Audit Logs, and Row Level Security (RLS)
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. SCHEMES TABLE
CREATE TABLE IF NOT EXISTS public.schemes (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    hindi_name TEXT,
    ministry_or_dept TEXT NOT NULL,
    jurisdiction TEXT NOT NULL CHECK (jurisdiction IN ('Central (PAN India)', 'State')),
    state TEXT,
    category TEXT NOT NULL CHECK (category IN ('Scholarship', 'Agriculture', 'Healthcare', 'Housing', 'Livelihood', 'Social Security', 'Women & Child')),
    benefit_summary TEXT NOT NULL,
    benefit_amount TEXT,
    brief_description TEXT NOT NULL,
    detailed_description TEXT NOT NULL,
    rules JSONB NOT NULL DEFAULT '{}'::jsonb,
    required_documents TEXT[] NOT NULL DEFAULT '{}',
    application_procedure TEXT[] NOT NULL DEFAULT '{}',
    official_application_url TEXT NOT NULL,
    source_url TEXT NOT NULL,
    last_verified_date DATE NOT NULL DEFAULT CURRENT_DATE,
    is_active BOOLEAN NOT NULL DEFAULT true,
    tags TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Index for efficient querying by jurisdiction, state, and category
CREATE INDEX IF NOT EXISTS idx_schemes_category ON public.schemes(category);
CREATE INDEX IF NOT EXISTS idx_schemes_jurisdiction ON public.schemes(jurisdiction);
CREATE INDEX IF NOT EXISTS idx_schemes_state ON public.schemes(state);
CREATE INDEX IF NOT EXISTS idx_schemes_active ON public.schemes(is_active);

-- Enable RLS on schemes
ALTER TABLE public.schemes ENABLE ROW LEVEL SECURITY;

-- Allow public read access to all active schemes
CREATE POLICY "Public schemes are viewable by everyone" 
ON public.schemes 
FOR SELECT 
USING (is_active = true);


-- 3. USER PROFILES TABLE (Linked with Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    phone_number TEXT,
    age INT CHECK (age >= 0 AND age <= 125),
    gender TEXT CHECK (gender IN ('male', 'female', 'transgender', 'other')),
    state TEXT,
    district TEXT,
    annual_family_income NUMERIC(12, 2),
    caste_category TEXT CHECK (caste_category IN ('General', 'OBC', 'SC', 'ST', 'EWS', 'Minority')),
    education_level TEXT,
    current_course TEXT,
    occupation TEXT,
    is_student BOOLEAN DEFAULT false,
    is_minority BOOLEAN DEFAULT false,
    has_disability BOOLEAN DEFAULT false,
    disability_percentage INT CHECK (disability_percentage >= 0 AND disability_percentage <= 100),
    land_holding_acres NUMERIC(8, 2) DEFAULT 0,
    has_bpl_or_ration_card BOOLEAN DEFAULT false,
    ration_card_type TEXT CHECK (ration_card_type IN ('AAY', 'BPL', 'APL', 'None')),
    preferred_language TEXT DEFAULT 'hi',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Enable RLS on profiles
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

-- Users can only view their own profile
CREATE POLICY "Users can view own profile" 
ON public.user_profiles 
FOR SELECT 
USING (auth.uid() = id);

-- Users can insert their own profile
CREATE POLICY "Users can insert own profile" 
ON public.user_profiles 
FOR INSERT 
WITH CHECK (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile" 
ON public.user_profiles 
FOR UPDATE 
USING (auth.uid() = id);


-- 4. SAVED SCHEMES TABLE (Bookmarked schemes per citizen)
CREATE TABLE IF NOT EXISTS public.saved_schemes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    scheme_id TEXT NOT NULL REFERENCES public.schemes(id) ON DELETE CASCADE,
    notes TEXT,
    saved_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT unique_user_scheme UNIQUE(user_id, scheme_id)
);

CREATE INDEX IF NOT EXISTS idx_saved_schemes_user ON public.saved_schemes(user_id);

-- Enable RLS on saved schemes
ALTER TABLE public.saved_schemes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own saved schemes" 
ON public.saved_schemes 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can save schemes" 
ON public.saved_schemes 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove own saved schemes" 
ON public.saved_schemes 
FOR DELETE 
USING (auth.uid() = user_id);


-- 5. ELIGIBILITY AUDIT & EVALUATION LOGS
-- Stores rule engine results for transparency & CSC printouts
CREATE TABLE IF NOT EXISTS public.eligibility_audits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    profile_snapshot JSONB NOT NULL,
    scheme_id TEXT NOT NULL REFERENCES public.schemes(id) ON DELETE CASCADE,
    outcome_status TEXT NOT NULL CHECK (outcome_status IN ('LIKELY_ELIGIBLE', 'MORE_INFO_REQUIRED', 'DOES_NOT_MATCH')),
    match_score INT NOT NULL,
    matched_rules TEXT[] NOT NULL DEFAULT '{}',
    unmatched_rules TEXT[] NOT NULL DEFAULT '{}',
    missing_fields TEXT[] NOT NULL DEFAULT '{}',
    reason_summary TEXT NOT NULL,
    evaluated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.eligibility_audits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own eligibility audits" 
ON public.eligibility_audits 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert eligibility audits" 
ON public.eligibility_audits 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- 6. PRIVATE DOCUMENT STORAGE BUCKET CONFIGURATION
-- Run this in Supabase Storage SQL editor or API:
-- INSERT INTO storage.buckets (id, name, public) VALUES ('citizen-documents', 'citizen-documents', false);
-- CREATE POLICY "Private document access for owner" ON storage.objects FOR ALL USING (auth.uid()::text = (storage.foldername(name))[1]);
