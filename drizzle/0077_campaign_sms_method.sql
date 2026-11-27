ALTER TABLE marketing_campaigns
  ADD COLUMN IF NOT EXISTS sms_provider text,
  ADD COLUMN IF NOT EXISTS sms_method text NOT NULL DEFAULT 'direct',
  ADD COLUMN IF NOT EXISTS sms_template_id integer REFERENCES sms_templates(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS sms_pattern_id text;
