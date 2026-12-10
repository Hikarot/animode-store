-- ============================================================
-- AniMode Store — VNPay Sandbox Settlement RPC (SECURITY DEFINER)
-- Safe to re-run in Supabase SQL Editor
-- ============================================================

CREATE OR REPLACE FUNCTION public.settle_order_from_vnpay(
  p_order_id UUID,
  p_phase TEXT,
  p_vnp_tag TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_updated INT := 0;
BEGIN
  IF p_phase = 'REMAINING_70' THEN
    UPDATE public.orders
    SET
      paid_amount = total_amount,
      remaining_amount = 0,
      status = 'PROCESSING',
      note = CASE
        WHEN note IS NULL OR btrim(note) = '' THEN p_vnp_tag
        ELSE note || ' | ' || p_vnp_tag
      END,
      updated_at = NOW()
    WHERE id = p_order_id
      AND (auth.uid() IS NULL OR user_id = auth.uid())
      AND order_type = 'PRE_ORDER'
      AND status IN ('DEPOSIT_PAID', 'ARRIVED_NOTIFY')
      AND COALESCE(remaining_amount, 0) > 0;

    GET DIAGNOSTICS v_updated = ROW_COUNT;
    RETURN v_updated > 0;
  END IF;

  UPDATE public.orders
  SET
    paid_amount = CASE
      WHEN order_type = 'PRE_ORDER' THEN LEAST(total_amount, COALESCE(deposit_amount, 0))
      ELSE total_amount
    END,
    remaining_amount = CASE
      WHEN order_type = 'PRE_ORDER' THEN GREATEST(0, total_amount - LEAST(total_amount, COALESCE(deposit_amount, 0)))
      ELSE 0
    END,
    status = CASE
      WHEN order_type = 'PRE_ORDER' THEN 'DEPOSIT_PAID'
      ELSE 'PROCESSING'
    END,
    payment_method = 'VNPAY',
    note = CASE
      WHEN note IS NULL OR btrim(note) = '' THEN p_vnp_tag
      ELSE note || ' | ' || p_vnp_tag
    END,
    updated_at = NOW()
  WHERE id = p_order_id
    AND (auth.uid() IS NULL OR user_id = auth.uid())
    AND status = 'PENDING_PAYMENT';

  GET DIAGNOSTICS v_updated = ROW_COUNT;
  RETURN v_updated > 0;
END;
$$;

REVOKE ALL ON FUNCTION public.settle_order_from_vnpay(UUID, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.settle_order_from_vnpay(UUID, TEXT, TEXT) TO authenticated, service_role;
