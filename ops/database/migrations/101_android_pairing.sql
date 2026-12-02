ALTER TABLE session ADD COLUMN android_field_only boolean NOT NULL DEFAULT false;
CREATE TABLE android_pairing (
  verifier_hash text PRIMARY KEY CHECK (verifier_hash ~ '^[0-9a-f]{64}$'),
  code_hash text UNIQUE NOT NULL,
  approved_session text REFERENCES session(session_hash) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
CREATE INDEX android_pairing_expiry ON android_pairing(expires_at);
