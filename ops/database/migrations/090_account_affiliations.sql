-- A stated job title can be kept on a profile before staff verify the relationship.
ALTER TABLE affiliation
  ADD COLUMN row_version integer NOT NULL DEFAULT 1 CHECK (row_version > 0),
  ADD COLUMN reviewed_by bigint REFERENCES account,
  ADD COLUMN verification_source text,
  ADD COLUMN reviewed_at timestamptz;
CREATE INDEX affiliation_organization_members ON affiliation(organization_id,person_id);

-- Each entry records the actor and the organization they represented at submission.
-- The inquiry revision already preserves the submitted name and position.
CREATE TABLE inquiry_affiliation_context (
  inquiry_id bigint PRIMARY KEY REFERENCES inquiry,
  affiliation_id bigint NOT NULL REFERENCES affiliation,
  organization_id bigint NOT NULL REFERENCES organization,
  account_id bigint NOT NULL REFERENCES account,
  recorded_at timestamptz NOT NULL DEFAULT now()
);
