CREATE TABLE gift_account_claim (
  claim_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  donation_id bigint NOT NULL REFERENCES donation,
  verified_revision_id bigint NOT NULL REFERENCES donation_revision,
  account_id bigint NOT NULL REFERENCES account,
  affiliation_id bigint REFERENCES affiliation,
  token_hash text NOT NULL UNIQUE CHECK (token_hash ~ '^[a-f0-9]{64}$'),
  verification_source text NOT NULL CHECK (length(trim(verification_source)) BETWEEN 1 AND 500),
  issued_by bigint NOT NULL REFERENCES account,
  issued_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  claimed_at timestamptz,
  revoked_at timestamptz,
  revoked_by bigint REFERENCES account,
  CHECK (issued_by <> account_id),
  CHECK (expires_at > issued_at),
  CHECK (claimed_at IS NULL OR claimed_at BETWEEN issued_at AND expires_at),
  CHECK ((revoked_at IS NULL) = (revoked_by IS NULL))
);
CREATE UNIQUE INDEX gift_claim_one_account ON gift_account_claim(donation_id,account_id) WHERE revoked_at IS NULL;
CREATE UNIQUE INDEX gift_claim_one_personal_giver ON gift_account_claim(donation_id) WHERE affiliation_id IS NULL AND revoked_at IS NULL;
CREATE INDEX gift_claim_account ON gift_account_claim(account_id) WHERE claimed_at IS NOT NULL AND revoked_at IS NULL;
