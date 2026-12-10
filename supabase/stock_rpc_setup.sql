-- ============================================================
-- AniMode Store — Atomic Stock RPCs (SECURITY DEFINER) & Stock Cleanup
-- Safe to re-run in Supabase SQL Editor
-- ============================================================

-- 1. Fix any variants where stock_quantity > 0 but status was stuck at SOLD_OUT
UPDATE public.product_variants
SET status = CASE
  WHEN EXISTS (
    SELECT 1 FROM public.products p
    WHERE p.id = product_variants.product_id AND p.preorder_deadline IS NOT NULL
  ) THEN 'PRE_ORDER'
  ELSE 'IN_STOCK'
END
WHERE status = 'SOLD_OUT' AND stock_quantity > 0;

-- 2. Atomic decrement RPC (runs with definer privileges, bypassing customer UPDATE RLS safely)
CREATE OR REPLACE FUNCTION public.decrement_variant_stock(
  p_variant_id UUID,
  p_qty INT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_updated INT;
BEGIN
  IF p_qty IS NULL OR p_qty <= 0 THEN
    RETURN FALSE;
  END IF;

  UPDATE public.product_variants
  SET
    stock_quantity = stock_quantity - p_qty,
    status = CASE
      WHEN (stock_quantity - p_qty) <= 0 THEN 'SOLD_OUT'
      ELSE status
    END
  WHERE id = p_variant_id
    AND status <> 'SOLD_OUT'
    AND stock_quantity >= p_qty;

  GET DIAGNOSTICS v_updated = ROW_COUNT;
  RETURN v_updated > 0;
END;
$$;

-- 3. Atomic restore RPC (used when cancelling an order or rolling back a failed checkout)
CREATE OR REPLACE FUNCTION public.restore_variant_stock(
  p_variant_id UUID,
  p_qty INT,
  p_order_type TEXT DEFAULT 'IN_STOCK'
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_qty IS NULL OR p_qty <= 0 THEN
    RETURN;
  END IF;

  UPDATE public.product_variants
  SET
    stock_quantity = stock_quantity + p_qty,
    status = CASE
      WHEN status = 'SOLD_OUT' AND (stock_quantity + p_qty) > 0 THEN
        CASE WHEN p_order_type = 'PRE_ORDER' THEN 'PRE_ORDER' ELSE 'IN_STOCK' END
      ELSE status
    END
  WHERE id = p_variant_id;
END;
$$;

REVOKE ALL ON FUNCTION public.decrement_variant_stock(UUID, INT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.decrement_variant_stock(UUID, INT) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.restore_variant_stock(UUID, INT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.restore_variant_stock(UUID, INT, TEXT) TO authenticated, service_role;
