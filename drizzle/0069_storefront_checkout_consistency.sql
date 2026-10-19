-- Honor the requested backorder selling policy for the four approved products.
-- This is additive to existing inventory and does not rewrite stock quantities.
UPDATE products
SET allow_backorder = true
WHERE id IN (63, 66, 68, 73)
  AND source = 'central'
  AND status IN ('active', 'out_of_stock')
  AND allow_backorder = false;

-- Only the postal carrier can apply the free-shipping threshold.
-- Keep Tipax and Chapar rates intact and disable their per-carrier free threshold.
UPDATE carriers SET free_threshold = 0
WHERE code IN ('tipax', 'chapar') AND free_threshold <> 0;
UPDATE carriers SET free_threshold = 5000000
WHERE code = 'post' AND free_threshold <> 5000000;
