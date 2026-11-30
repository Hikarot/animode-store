-- ============================================================
-- AniMode Store — Grant API Permissions to anon & authenticated
-- (RLS policies still enforce row-level security on every table)
-- ============================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Allow anon & authenticated to read public tables (RLS filters rows)
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon, authenticated;

-- Allow logged-in users to insert/update/delete their own rows (enforced by RLS)
GRANT INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;

-- Allow sequence usage
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
