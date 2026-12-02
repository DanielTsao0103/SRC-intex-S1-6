ALTER TABLE account ADD COLUMN field_only boolean NOT NULL DEFAULT false;
UPDATE account SET field_only=true WHERE auth_subject='local:field';
