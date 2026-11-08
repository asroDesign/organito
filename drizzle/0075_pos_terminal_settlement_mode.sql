-- Add settlement routing to centrally managed POS terminals without changing sales or journals.
ALTER TABLE pos_terminals ADD COLUMN IF NOT EXISTS settlement_mode text NOT NULL DEFAULT 'clearing';
ALTER TABLE pos_terminals ADD COLUMN IF NOT EXISTS settlement_account_id integer;
ALTER TABLE pos_terminals ADD COLUMN IF NOT EXISTS clearing_detail_id integer;

