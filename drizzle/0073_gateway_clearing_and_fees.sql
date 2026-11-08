-- Additive chart-of-accounts upgrade. Existing journals and balances are preserved.
UPDATE accounts
SET name = 'وجوه در راه نزد درگاه پرداخت'
WHERE code = '1101';

INSERT INTO accounts (code, name, level, type, parent_id)
SELECT '1103', 'وجوه نقد نزد بانک', 'subsidiary', 'asset', parent.id
FROM accounts parent
WHERE parent.code = '11'
ON CONFLICT (code) DO NOTHING;

INSERT INTO accounts (code, name, level, type, parent_id)
SELECT '5203', 'کارمزد بانکی و درگاه پرداخت', 'subsidiary', 'expense', parent.id
FROM accounts parent
WHERE parent.code = '5'
ON CONFLICT (code) DO NOTHING;
