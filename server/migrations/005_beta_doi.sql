-- Double-Opt-in + Abmeldung für Beta-Anmeldungen (Versand über die Brevo-API,
-- s. src/mail.ts). status: 'pending' (angemeldet, Bestätigung offen) ->
-- 'confirmed' (Bestätigt) -> 'unsubscribed' (abgemeldet; erneute Anmeldung
-- setzt zurück auf pending). Vorhandene Zeilen gelten rückwirkend als
-- 'confirmed' – sie stammen aus der Zeit vor dem Double-Opt-in.
ALTER TABLE beta_signups ADD COLUMN status TEXT NOT NULL DEFAULT 'confirmed';
ALTER TABLE beta_signups ADD COLUMN status_at TEXT NOT NULL DEFAULT '';
ALTER TABLE beta_signups ADD COLUMN token TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_beta_token ON beta_signups (token);
