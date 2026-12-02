-- An operator may stage verified private copies. Application publication and
-- read paths deliberately have no dependency on the copy ledger.
CREATE TABLE media_archive_namespace (
  singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton),
  namespace_id uuid NOT NULL UNIQUE DEFAULT gen_random_uuid()
);
INSERT INTO media_archive_namespace DEFAULT VALUES;
CREATE TRIGGER preserve_archive_namespace BEFORE UPDATE OR DELETE ON media_archive_namespace
  FOR EACH ROW EXECUTE FUNCTION reject_history_mutation();

CREATE VIEW media_archive_source AS
  SELECT 'photo'::text AS kind, m.media_asset_id AS source_id, 1 AS version_no,
         m.byte_size, m.sha256
    FROM media_asset m JOIN field_photo_transfer t USING(media_asset_id) WHERE t.complete
  UNION ALL
  SELECT 'document', v.document_version_id, v.version_no, octet_length(f.file_bytes)::bigint, v.sha256
    FROM document_version v JOIN accountability_file f USING(document_version_id)
    JOIN accountability_revision r USING(document_version_id)
   WHERE EXISTS(SELECT 1 FROM accountability_decision d WHERE d.revision_id=r.revision_id AND d.action='publish');

-- The WHERE condition on each lookup limits byte assembly to one object.
CREATE VIEW media_archive_bytes AS
  SELECT 'photo'::text AS kind,t.media_asset_id AS source_id,
         (SELECT string_agg(c.bytes,''::bytea ORDER BY c.start_offset) FROM field_photo_chunk c
           WHERE c.media_asset_id=t.media_asset_id) AS bytes
    FROM field_photo_transfer t WHERE t.complete
  UNION ALL
  SELECT 'document',f.document_version_id,f.file_bytes
    FROM accountability_file f JOIN accountability_revision r USING(document_version_id)
   WHERE EXISTS(SELECT 1 FROM accountability_decision d WHERE d.revision_id=r.revision_id AND d.action='publish');

CREATE TABLE media_archive_manifest (
  destination_hash text NOT NULL CHECK(destination_hash ~ '^[0-9a-f]{64}$'),
  kind text NOT NULL CHECK(kind IN ('document','photo')),
  source_id bigint NOT NULL CHECK(source_id>0),
  version_no integer NOT NULL CHECK(version_no>0),
  object_key text NOT NULL CHECK(object_key ~ '^private-archive/v1/[0-9a-f-]{36}/(document|photo)/[0-9]+/v[0-9]+$'),
  object_version text NOT NULL CHECK(length(object_version) BETWEEN 1 AND 1024 AND object_version<>'null'),
  byte_size integer NOT NULL CHECK(byte_size BETWEEN 1 AND 1048576),
  sha256 text NOT NULL CHECK(sha256 ~ '^[0-9a-f]{64}$'),
  verified_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(destination_hash,kind,source_id),
  UNIQUE(destination_hash,object_key)
);
CREATE TRIGGER preserve_archive_manifest BEFORE UPDATE OR DELETE ON media_archive_manifest
  FOR EACH ROW EXECUTE FUNCTION reject_history_mutation();
