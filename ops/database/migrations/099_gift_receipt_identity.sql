-- A provider is a human-entered name. Account and transaction references are opaque.
LOCK TABLE donation IN SHARE ROW EXCLUSIVE MODE;
CREATE TABLE donation_receipt_key (
  receipt_key_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  provider_name text NOT NULL, provider_account_ref text NOT NULL, external_transaction_ref text NOT NULL,
  legacy_conflict boolean NOT NULL DEFAULT false,
  CONSTRAINT gift_receipt_provider_identity UNIQUE(provider_name,provider_account_ref,external_transaction_ref)
);
INSERT INTO donation_receipt_key(provider_name,provider_account_ref,external_transaction_ref,legacy_conflict)
  SELECT lower(btrim(provider)),provider_account_ref,external_transaction_ref,count(*)>1 FROM donation GROUP BY 1,2,3;
CREATE INDEX gift_source_reference ON donation(lower(btrim(provider)),provider_account_ref,external_transaction_ref);

-- Trigger-only privilege. An unsuccessful receipt insert rolls back the reservation.
CREATE FUNCTION reserve_gift_receipt_key() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER
  SET search_path=pg_catalog,pg_temp AS $$
BEGIN
  INSERT INTO src_course.donation_receipt_key(provider_name,provider_account_ref,external_transaction_ref)
    VALUES(lower(btrim(NEW.provider)),NEW.provider_account_ref,NEW.external_transaction_ref);
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION reserve_gift_receipt_key() FROM PUBLIC;
CREATE TRIGGER reserve_gift_key AFTER INSERT ON donation FOR EACH ROW EXECUTE FUNCTION reserve_gift_receipt_key();
CREATE TRIGGER protect_gift_identity BEFORE UPDATE OF provider,provider_account_ref,external_transaction_ref ON donation
  FOR EACH ROW WHEN ((lower(btrim(NEW.provider)),NEW.provider_account_ref,NEW.external_transaction_ref)
  IS DISTINCT FROM (lower(btrim(OLD.provider)),OLD.provider_account_ref,OLD.external_transaction_ref)) EXECUTE FUNCTION reject_history_mutation();
CREATE TRIGGER receipt_key_history BEFORE UPDATE OR DELETE ON donation_receipt_key FOR EACH ROW EXECUTE FUNCTION reject_history_mutation();
CREATE TABLE gift_receipt_reconciliation (
  receipt_key_id bigint NOT NULL REFERENCES donation_receipt_key, version_no integer NOT NULL CHECK(version_no>0),
  selected_donation_id bigint REFERENCES donation, evidence_version_id bigint NOT NULL REFERENCES document_text_evidence,
  reviewed_by bigint NOT NULL REFERENCES account, reviewed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(receipt_key_id,version_no)
);
CREATE TRIGGER gift_reconciliation_history BEFORE UPDATE OR DELETE ON gift_receipt_reconciliation FOR EACH ROW EXECUTE FUNCTION reject_history_mutation();
CREATE VIEW gift_receipt_identity_conflicts AS
  SELECT k.receipt_key_id,k.provider_name,k.provider_account_ref,k.external_transaction_ref,
    coalesce(r.version_no,0) AS version_no,r.selected_donation_id,r.evidence_version_id,r.reviewed_by,r.reviewed_at
  FROM donation_receipt_key k LEFT JOIN LATERAL (SELECT * FROM gift_receipt_reconciliation s
    WHERE s.receipt_key_id=k.receipt_key_id ORDER BY version_no DESC LIMIT 1) r ON true WHERE k.legacy_conflict;
CREATE VIEW gift_receipt_conflict_members AS
  SELECT c.*,d.donation_id FROM gift_receipt_identity_conflicts c JOIN donation d
    ON lower(btrim(d.provider))=c.provider_name AND d.provider_account_ref=c.provider_account_ref AND d.external_transaction_ref=c.external_transaction_ref;
-- Keep immutable approval history usable for corrections even when a receipt is withheld.
CREATE VIEW reviewed_gift_revisions AS
  SELECT DISTINCT ON(r.donation_id) r.donation_revision_id,r.donation_id,r.version_no,r.received_on,r.currency_code,r.gross_amount,
    r.fee_amount,r.restriction_text,r.evidence_version_id,r.recorded_by,r.created_at
  FROM donation_revision r JOIN donation_review q USING(donation_revision_id) WHERE q.decision='approved'
  ORDER BY r.donation_id,r.version_no DESC;
CREATE OR REPLACE VIEW current_verified_gifts AS
  SELECT r.* FROM reviewed_gift_revisions r WHERE NOT EXISTS(SELECT 1 FROM gift_receipt_conflict_members c
    WHERE c.donation_id=r.donation_id AND c.selected_donation_id IS DISTINCT FROM r.donation_id);
CREATE OR REPLACE FUNCTION protect_gift_correction() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE rev donation_revision%ROWTYPE; prior_currency text; adjustment numeric;
BEGIN
 IF NEW.decision<>'approved' THEN RETURN NEW; END IF;
 SELECT * INTO rev FROM donation_revision WHERE donation_revision_id=NEW.donation_revision_id;
 PERFORM 1 FROM donation WHERE donation_id=rev.donation_id FOR UPDATE;
 SELECT currency_code INTO prior_currency FROM reviewed_gift_revisions WHERE donation_id=rev.donation_id;
 IF prior_currency IS NOT NULL AND prior_currency<>rev.currency_code THEN
   RAISE EXCEPTION 'Verified gift currency is fixed; reconcile a distinct transaction' USING ERRCODE='23514';
 END IF;
 SELECT COALESCE(sum(CASE WHEN event_type='refund_reversal' THEN -amount ELSE amount END),0) INTO adjustment FROM donation_event WHERE donation_id=rev.donation_id;
 IF adjustment>rev.gross_amount THEN RAISE EXCEPTION 'Corrected gift cannot be below existing adjustments' USING ERRCODE='23514'; END IF;
 RETURN NEW;
END $$;

CREATE FUNCTION check_gift_reconciliation() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended('gift-identity:'||NEW.receipt_key_id,0));
  IF NOT EXISTS(SELECT 1 FROM gift_receipt_identity_conflicts WHERE receipt_key_id=NEW.receipt_key_id AND version_no+1=NEW.version_no)
    OR NOT EXISTS(SELECT 1 FROM account a JOIN account_access_role ar USING(account_id)
      WHERE a.account_id=NEW.reviewed_by AND a.disabled_at IS NULL AND NOT a.field_only AND ar.role_code='admin')
    THEN RAISE EXCEPTION 'Current duplicate group and active administrator required' USING ERRCODE='23514'; END IF;
  -- Serialize with pending gift reviews and incoming provider adjustments on every member.
  PERFORM 1 FROM donation d JOIN gift_receipt_conflict_members m USING(donation_id)
    WHERE m.receipt_key_id=NEW.receipt_key_id ORDER BY d.donation_id FOR UPDATE OF d;
  IF NEW.selected_donation_id IS NOT NULL THEN
    IF NOT EXISTS(SELECT 1 FROM gift_receipt_conflict_members m JOIN reviewed_gift_revisions r USING(donation_id)
      WHERE m.receipt_key_id=NEW.receipt_key_id AND r.donation_id=NEW.selected_donation_id)
      THEN RAISE EXCEPTION 'Select an approved gift from this group' USING ERRCODE='23514'; END IF;
    IF EXISTS(SELECT 1 FROM gift_receipt_conflict_members m JOIN donation_event e USING(donation_id)
      WHERE m.receipt_key_id=NEW.receipt_key_id AND NOT EXISTS(SELECT 1 FROM donation_event matched
      WHERE matched.donation_id=NEW.selected_donation_id AND
        (matched.external_event_ref,matched.event_type,matched.amount,matched.effective_on)=(e.external_event_ref,e.event_type,e.amount,e.effective_on)))
      THEN RAISE EXCEPTION 'Selected receipt lacks a documented provider adjustment from this group; keep the receipts on hold' USING ERRCODE='23514'; END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER gift_reconciliation_guard BEFORE INSERT ON gift_receipt_reconciliation FOR EACH ROW EXECUTE FUNCTION check_gift_reconciliation();
