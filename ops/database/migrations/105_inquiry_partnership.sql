-- A guest may complete an invitation once. Keep the original contact and inquiry unchanged.
CREATE TABLE inquiry_partnership (
  inquiry_id bigint PRIMARY KEY REFERENCES inquiry(inquiry_id) ON DELETE RESTRICT,
  participant_type text NOT NULL CHECK (participant_type IN ('person','university','business','institution')),
  organization_name text CHECK (length(btrim(organization_name)) BETWEEN 1 AND 200),
  contact_role text CHECK (length(btrim(contact_role)) BETWEEN 1 AND 120),
  goal text NOT NULL CHECK (length(btrim(goal)) BETWEEN 1 AND 1000),
  timing text NOT NULL CHECK (length(btrim(timing)) BETWEEN 1 AND 160),
  details text CHECK (length(btrim(details)) BETWEEN 1 AND 1000),
  submitted_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  CHECK (CASE WHEN participant_type='person' THEN organization_name IS NULL AND contact_role IS NULL
              ELSE organization_name IS NOT NULL AND contact_role IS NOT NULL END)
);
CREATE TRIGGER partnership_history BEFORE UPDATE OR DELETE ON inquiry_partnership
  FOR EACH ROW EXECUTE FUNCTION reject_history_mutation();
