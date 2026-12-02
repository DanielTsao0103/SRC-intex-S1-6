-- Bind each website revision to the exact independently cleared field release.
-- A fresh release for the same field revision cannot reauthorize an old article.
CREATE TABLE content_field_release (
  content_revision_id bigint NOT NULL REFERENCES content_revision,
  release_ref uuid NOT NULL REFERENCES field_public_release(release_ref),
  source_kind text NOT NULL CHECK(source_kind IN ('story','photo')),
  PRIMARY KEY(content_revision_id,release_ref,source_kind)
);
CREATE TRIGGER content_field_release_capture BEFORE INSERT OR UPDATE OR DELETE ON content_field_release
  FOR EACH ROW EXECUTE FUNCTION immutable_capture_links('content_revision','content_revision_id');

CREATE VIEW editor_field_source_option AS
SELECT c.release_ref,k.source_kind,c.field_revision_id,c.media_asset_id,c.released_at,c.public_title AS title,
       CASE WHEN k.source_kind='story' THEN c.public_summary END AS summary,
       CASE WHEN k.source_kind='photo' THEN c.photo_description END AS description
FROM current_field_releases c JOIN field_entry e USING(field_entry_id)
CROSS JOIN (VALUES ('story'),('photo')) k(source_kind)
WHERE c.province_code IS NOT NULL AND
  ((k.source_kind='story' AND e.entry_type='story') OR (k.source_kind='photo' AND c.media_asset_id IS NOT NULL));

CREATE OR REPLACE VIEW safe_public_content AS
WITH page_event AS (
  SELECT DISTINCT ON(r.content_page_id) r.content_page_id,p.content_revision_id
    FROM publication p JOIN content_revision r USING(content_revision_id)
   ORDER BY r.content_page_id,p.occurred_at DESC,p.publication_id DESC
)
SELECT r.* FROM page_event chosen JOIN content_revision r USING(content_revision_id)
  JOIN LATERAL (SELECT p.action,p.occurred_at FROM publication p WHERE p.content_revision_id=r.content_revision_id
    ORDER BY p.event_no DESC LIMIT 1) released ON released.action='publish'
WHERE NOT EXISTS (
  SELECT 1 FROM content_field_release l WHERE l.content_revision_id=r.content_revision_id
    AND NOT EXISTS (SELECT 1 FROM editor_field_source_option o WHERE o.release_ref=l.release_ref
      AND o.source_kind=l.source_kind AND o.released_at<=released.occurred_at)
) AND NOT EXISTS (
  SELECT 1 FROM content_media cm JOIN media_asset m USING(media_asset_id) WHERE cm.content_revision_id=r.content_revision_id
    AND (m.withdrawn_at IS NOT NULL OR
      (NOT EXISTS(SELECT 1 FROM media_consent mc WHERE mc.media_asset_id=m.media_asset_id)
       AND NOT EXISTS(SELECT 1 FROM content_field_release l JOIN editor_field_source_option o USING(release_ref,source_kind)
        WHERE l.content_revision_id=r.content_revision_id AND o.source_kind='photo' AND o.media_asset_id=m.media_asset_id
          AND o.released_at<=released.occurred_at))
      OR EXISTS(SELECT 1 FROM media_consent mc JOIN consent c USING(consent_id) LEFT JOIN consent_evidence e USING(consent_id)
        WHERE mc.media_asset_id=m.media_asset_id AND (c.withdrawn_at IS NOT NULL OR e.allows_media IS DISTINCT FROM true
          OR e.verified_at>released.occurred_at)))
) AND NOT EXISTS (
  SELECT 1 FROM content_source cs WHERE cs.content_revision_id=r.content_revision_id
    AND (NOT EXISTS(SELECT 1 FROM field_review f WHERE f.field_revision_id=cs.field_revision_id
        AND f.decision='approved' AND f.reviewed_at<=released.occurred_at)
      OR NOT field_summary_permitted(cs.field_revision_id,released.occurred_at))
);
