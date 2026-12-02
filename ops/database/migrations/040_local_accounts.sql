CREATE TABLE local_signup (
 token_hash text PRIMARY KEY, email text NOT NULL, name text NOT NULL,
 salt text NOT NULL, password_hash text NOT NULL, expires_at timestamptz NOT NULL
);
CREATE INDEX local_signup_expiry ON local_signup(expires_at);
ALTER TABLE person ADD COLUMN profile_version int NOT NULL DEFAULT 1;
CREATE TABLE local_mail_delivery (
 email_outbox_id bigint PRIMARY KEY REFERENCES email_outbox, delivered_at timestamptz NOT NULL DEFAULT now()
);
