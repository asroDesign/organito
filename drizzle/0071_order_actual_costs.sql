CREATE TABLE IF NOT EXISTS order_cost_entries (
  id serial PRIMARY KEY,
  order_id integer NOT NULL,
  order_item_id integer,
  kind text NOT NULL,
  quantity integer NOT NULL DEFAULT 1,
  amount bigint NOT NULL,
  unit_cost bigint,
  supplier_name text,
  invoice_number text,
  settlement text NOT NULL DEFAULT 'payable',
  estimated_amount bigint NOT NULL DEFAULT 0,
  journal_entry_id integer,
  user_id integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS order_cost_entries_order_idx ON order_cost_entries(order_id, created_at);
CREATE INDEX IF NOT EXISTS order_cost_entries_item_idx ON order_cost_entries(order_item_id);
