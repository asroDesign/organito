ALTER TABLE central_pos_sales
  DROP CONSTRAINT IF EXISTS central_pos_amounts_valid;

ALTER TABLE central_pos_sales
  ADD CONSTRAINT central_pos_amounts_valid
  CHECK (
    subtotal >= 0
    AND discount >= 0
    AND discount <= subtotal
    AND shipping_cost >= 0
    AND total = subtotal - discount + shipping_cost
  ) NOT VALID;
