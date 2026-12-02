-- Keep the normalized content tables authoritative. Only editor-specific columns
-- and route reservations live here. Historical revisions remain immutable.
ALTER TABLE content_page ADD COLUMN editor_key text UNIQUE,
  ADD COLUMN editor_version integer NOT NULL DEFAULT 1 CHECK (editor_version > 0),
  ADD COLUMN editor_custom boolean NOT NULL DEFAULT false;
CREATE TABLE editor_address (
  address text PRIMARY KEY,
  content_page_id bigint NOT NULL REFERENCES content_page,
  was_published boolean NOT NULL DEFAULT false
);
CREATE INDEX editor_address_page ON editor_address(content_page_id);
CREATE TABLE editor_library_image (
  image_key text PRIMARY KEY,
  withdrawn_at timestamptz
);
INSERT INTO editor_library_image (image_key) VALUES
  ('solomon-learning'), ('island-coast'), ('shoreline'), ('palm-island'),
  ('service-cambodia'), ('service-ecuador');
CREATE INDEX publication_latest ON publication (occurred_at DESC, publication_id DESC);
