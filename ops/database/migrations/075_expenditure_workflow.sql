-- Proposals retain unverified payment details outside the verified expenditure ledger.
CREATE TABLE expenditure_proposal (
  proposal_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  source_system text NOT NULL, source_transaction_ref text NOT NULL,
  replaces_id bigint REFERENCES expenditure_record,
  project_id bigint NOT NULL REFERENCES project, paid_on date NOT NULL,
  currency_code text NOT NULL REFERENCES currency, amount numeric(14,2) NOT NULL CHECK(amount>0),
  payee text NOT NULL CHECK(length(btrim(payee))>0), category text NOT NULL CHECK(length(btrim(category))>0),
  description text NOT NULL, record_state text NOT NULL CHECK(record_state IN ('paid','void')),
  evidence_version_id bigint NOT NULL REFERENCES document_text_evidence,
  recorded_by bigint NOT NULL REFERENCES account, recorded_at timestamptz NOT NULL DEFAULT now(),
  CHECK(record_state<>'void' OR replaces_id IS NOT NULL)
);
CREATE INDEX expenditure_queue ON expenditure_proposal(source_system,source_transaction_ref,proposal_id DESC);
CREATE TABLE expenditure_decision (
  proposal_id bigint PRIMARY KEY REFERENCES expenditure_proposal,
  decision text NOT NULL CHECK(decision IN ('approved','rejected')),
  reason text NOT NULL CHECK(length(btrim(reason))>0),
  reviewer bigint NOT NULL REFERENCES account, reviewed_at timestamptz NOT NULL DEFAULT now(),
  verified_id bigint UNIQUE REFERENCES expenditure_record,
  CHECK((decision='approved')=(verified_id IS NOT NULL))
);
CREATE TRIGGER expenditure_proposal_history BEFORE UPDATE OR DELETE ON expenditure_proposal
  FOR EACH ROW EXECUTE FUNCTION reject_history_mutation();
CREATE TRIGGER expenditure_decision_history BEFORE UPDATE OR DELETE ON expenditure_decision
  FOR EACH ROW EXECUTE FUNCTION reject_history_mutation();

CREATE FUNCTION approve_expenditure_proposal() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE proposal expenditure_proposal%ROWTYPE; prior expenditure_record%ROWTYPE;
BEGIN
  SELECT * INTO STRICT proposal FROM expenditure_proposal WHERE proposal_id=NEW.proposal_id;
  IF proposal.recorded_by=NEW.reviewer OR NOT EXISTS(SELECT 1 FROM account a JOIN account_access_role ar USING(account_id)
    WHERE a.account_id=NEW.reviewer AND a.disabled_at IS NULL AND NOT a.field_only AND ar.role_code IN ('admin','editor'))
    THEN RAISE EXCEPTION 'Active independent reviewer required' USING ERRCODE='23514'; END IF;
  IF NEW.decision='approved' THEN
    IF proposal.paid_on>(now() AT TIME ZONE 'Pacific/Guadalcanal')::date THEN
      RAISE EXCEPTION 'A future payment cannot be verified' USING ERRCODE='23514'; END IF;
    IF proposal.replaces_id IS NOT NULL THEN
      SELECT * INTO STRICT prior FROM expenditure_record WHERE expenditure_record_id=proposal.replaces_id;
      IF proposal.record_state='void' AND (prior.record_state='void' OR
        ROW(prior.project_id,prior.paid_on,prior.currency_code,prior.amount)
        IS DISTINCT FROM ROW(proposal.project_id,proposal.paid_on,proposal.currency_code,proposal.amount)) THEN
        RAISE EXCEPTION 'Void must reference the same verified payment' USING ERRCODE='23514'; END IF;
    END IF;
    INSERT INTO expenditure_record(source_system,source_transaction_ref,revision_no,replaces_id,
      project_id,paid_on,currency_code,amount,description,record_state,evidence_version_id,recorded_by,verified_by,verified_at)
    VALUES(proposal.source_system,proposal.source_transaction_ref,coalesce(prior.revision_no,0)+1,proposal.replaces_id,
      proposal.project_id,proposal.paid_on,proposal.currency_code,proposal.amount,proposal.description,proposal.record_state,
      proposal.evidence_version_id,proposal.recorded_by,NEW.reviewer,NEW.reviewed_at) RETURNING expenditure_record_id INTO NEW.verified_id;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER expenditure_approval BEFORE INSERT ON expenditure_decision FOR EACH ROW EXECUTE FUNCTION approve_expenditure_proposal();
