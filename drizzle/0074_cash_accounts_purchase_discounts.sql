-- Additive bookkeeping metadata for fixed bank/cash accounts and purchase discounts.
ALTER TABLE accounts ADD COLUMN IF NOT EXISTS cash_account_type text;
UPDATE accounts SET cash_account_type = 'bank' WHERE code = '1103' AND cash_account_type IS NULL;

ALTER TABLE inventory_receipts ADD COLUMN IF NOT EXISTS payment_account_id integer;
ALTER TABLE inventory_receipts ADD COLUMN IF NOT EXISTS discount bigint NOT NULL DEFAULT 0;
ALTER TABLE inventory_supplier_payments ADD COLUMN IF NOT EXISTS payment_account_id integer;
ALTER TABLE order_cost_entries ADD COLUMN IF NOT EXISTS payment_account_id integer;
ALTER TABLE order_consumptions ADD COLUMN IF NOT EXISTS payment_account_id integer;
ALTER TABLE inventory_documents ADD COLUMN IF NOT EXISTS payment_account_id integer;
ALTER TABLE inventory_documents ADD COLUMN IF NOT EXISTS discount bigint NOT NULL DEFAULT 0;
