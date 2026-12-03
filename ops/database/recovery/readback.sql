-- Check linked values, not just independent table counts.
SET search_path = src_course, public;
SELECT json_build_object(
  'inquiries', (SELECT count(*) FROM inquiry),
  'history', (SELECT array_agg(e.to_status ORDER BY e.event_no)
    FROM inquiry q JOIN inquiry_status_event e USING(inquiry_id)
    JOIN inquiry_revision r USING(inquiry_id) JOIN inquiry_pillar USING(inquiry_revision_id)
    JOIN inquiry_support USING(inquiry_revision_id)
    WHERE q.inquiry_ref = 'INQ-synthetic' AND r.message = 'Synthetic recovery request'
      AND pillar_code = 'EDU' AND support_code = 'MENTOR'),
  'visits', (SELECT count(*) FROM field_entry),
  'review', (SELECT decision FROM field_entry JOIN field_revision USING(field_entry_id)
    JOIN field_visit_duration USING(field_revision_id) JOIN field_review USING(field_revision_id)
    WHERE entry_ref = 'visit-drill' AND recorded_by <> reviewed_by AND minutes = 45
      AND reason = 'Synthetic verification' AND note = 'Synthetic visit'),
  'public_releases', (SELECT count(*) FROM field_public_release),
  'chunks', (SELECT count(*) FROM field_photo_chunk),
  'png_sha256', (SELECT encode(sha256(string_agg(bytes, ''::bytea ORDER BY start_offset)), 'hex')
    FROM field_entry JOIN field_revision USING(field_entry_id) JOIN field_media USING(field_revision_id)
    JOIN media_asset m USING(media_asset_id) JOIN field_photo_transfer USING(media_asset_id)
    JOIN field_photo_chunk USING(media_asset_id)
    WHERE entry_ref = 'visit-drill' AND complete AND no_people_declared
    GROUP BY m.media_asset_id HAVING sum(octet_length(bytes)) = m.byte_size
      AND encode(sha256(string_agg(bytes, ''::bytea ORDER BY start_offset)), 'hex') = m.sha256),
  'staff_tables', (SELECT count(*) FROM information_schema.tables WHERE table_schema = 'staff_auth')
);
