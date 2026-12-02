-- A public page is a publishing decision made at a specific time. Later field
-- reviews or consent verification must not revive an earlier withheld version.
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
  SELECT 1 FROM content_media cm JOIN media_asset m USING(media_asset_id) WHERE cm.content_revision_id=r.content_revision_id
    AND (m.withdrawn_at IS NOT NULL OR NOT EXISTS(SELECT 1 FROM media_consent mc WHERE mc.media_asset_id=m.media_asset_id)
      OR EXISTS(SELECT 1 FROM media_consent mc JOIN consent c USING(consent_id) LEFT JOIN consent_evidence e USING(consent_id)
        WHERE mc.media_asset_id=m.media_asset_id AND (c.withdrawn_at IS NOT NULL OR e.allows_media IS DISTINCT FROM true
          OR e.verified_at>released.occurred_at)))
) AND NOT EXISTS (
  SELECT 1 FROM content_source cs WHERE cs.content_revision_id=r.content_revision_id
    AND (NOT EXISTS(SELECT 1 FROM field_review f WHERE f.field_revision_id=cs.field_revision_id
        AND f.decision='approved' AND f.reviewed_at<=released.occurred_at)
      OR NOT field_summary_permitted(cs.field_revision_id,released.occurred_at))
);
