-- ============================================================
-- AniMode Store — Add is_active Lock/Hide support for Categories & Brands
-- Safe to re-run in Supabase SQL Editor
-- ============================================================

ALTER TABLE public.categories
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE public.brands
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;
