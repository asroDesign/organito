ALTER TABLE order_cost_entries ADD COLUMN IF NOT EXISTS payment_location text;

CREATE TABLE IF NOT EXISTS inventory_product_consumables (
  id serial PRIMARY KEY,
  product_id integer NOT NULL,
  variant_id integer,
  material_product_id integer NOT NULL,
  material_variant_id integer,
  quantity_per_item integer NOT NULL CHECK (quantity_per_item > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS inventory_product_consumables_product_idx ON inventory_product_consumables(product_id, variant_id);

CREATE TABLE IF NOT EXISTS order_consumptions (
  id serial PRIMARY KEY,
  order_id integer NOT NULL,
  order_item_id integer NOT NULL,
  product_id integer NOT NULL,
  variant_id integer,
  required_qty integer NOT NULL CHECK (required_qty >= 0),
  consumed_qty integer NOT NULL DEFAULT 0 CHECK (consumed_qty >= 0),
  unit_cost bigint NOT NULL DEFAULT 0,
  source text NOT NULL DEFAULT 'inventory',
  settlement text,
  payment_location text,
  supplier_name text,
  invoice_number text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS order_consumptions_order_idx ON order_consumptions(order_id, order_item_id);
