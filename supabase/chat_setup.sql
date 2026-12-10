-- ============================================================
-- AniMode Store — Customer Support Chat Table & RLS
-- Safe to re-run
-- ============================================================

CREATE TABLE IF NOT EXISTS public.support_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  sender_role TEXT NOT NULL CHECK (sender_role IN ('CUSTOMER', 'ADMIN')),
  message TEXT NOT NULL CHECK (char_length(message) BETWEEN 1 AND 1000),
  product_context JSONB,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.support_messages
  ADD COLUMN IF NOT EXISTS product_context JSONB;

CREATE INDEX IF NOT EXISTS idx_support_messages_user_created
  ON public.support_messages(user_id, created_at ASC);

ALTER TABLE public.support_messages ENABLE ROW LEVEL SECURITY;

GRANT USAGE ON SCHEMA public TO authenticated, anon;
GRANT SELECT, INSERT, UPDATE ON public.support_messages TO authenticated;
GRANT ALL ON public.support_messages TO service_role;

DROP POLICY IF EXISTS "Customers read own support messages" ON public.support_messages;
CREATE POLICY "Customers read own support messages"
  ON public.support_messages FOR SELECT
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'ADMIN'
    )
  );

DROP POLICY IF EXISTS "Customers send own support messages" ON public.support_messages;
CREATE POLICY "Customers send own support messages"
  ON public.support_messages FOR INSERT
  WITH CHECK (
    (
      auth.uid() = user_id
      AND sender_role = 'CUSTOMER'
    )
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'ADMIN'
    )
  );

DROP POLICY IF EXISTS "Admins update support messages" ON public.support_messages;
CREATE POLICY "Admins update support messages"
  ON public.support_messages FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'ADMIN'
    )
  );
