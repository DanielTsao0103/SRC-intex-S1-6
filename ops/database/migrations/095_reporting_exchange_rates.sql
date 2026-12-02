-- Retain every prior rate. A correction creates the next version for the same
-- direction, effective instant, source and type.
ALTER TABLE exchange_rate ADD COLUMN version_no integer NOT NULL DEFAULT 1 CHECK(version_no>0),
  ADD COLUMN previous_rate_id bigint UNIQUE REFERENCES exchange_rate,
  ADD COLUMN recorded_by bigint REFERENCES account,
  ADD COLUMN recorded_at timestamptz,
  ADD COLUMN source_note text;
ALTER TABLE exchange_rate ADD UNIQUE(from_currency,to_currency,effective_at,source,rate_type,version_no);
ALTER TABLE exchange_rate DROP CONSTRAINT exchange_rate_from_currency_to_currency_effective_at_source_key;

-- An explicit staff choice permits this exact rate and source label to be used
-- for display. The source note and the operator's identity remain private.
CREATE TABLE exchange_rate_display_event (
  display_event_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  exchange_rate_id bigint NOT NULL REFERENCES exchange_rate,
  action text NOT NULL CHECK(action IN ('select','withdraw')),
  published_source text NOT NULL CHECK(length(trim(published_source)) BETWEEN 1 AND 160),
  recorded_by bigint NOT NULL REFERENCES account,
  recorded_at timestamptz NOT NULL DEFAULT now()
);
CREATE TRIGGER fx_display_history BEFORE UPDATE OR DELETE ON exchange_rate_display_event
  FOR EACH ROW EXECUTE FUNCTION reject_history_mutation();
CREATE INDEX exchange_rate_display_rate ON exchange_rate_display_event(exchange_rate_id,display_event_id DESC);
CREATE VIEW current_display_exchange_rate AS
  SELECT * FROM (SELECT DISTINCT ON (x.from_currency,x.to_currency,(x.effective_at AT TIME ZONE 'UTC')::date)
    x.exchange_rate_id,x.from_currency,x.to_currency,(x.effective_at AT TIME ZONE 'UTC')::date AS rate_day,
    x.rate,x.version_no,x.rate_type,e.published_source,e.action,e.display_event_id
    FROM exchange_rate_display_event e JOIN exchange_rate x USING(exchange_rate_id)
    ORDER BY x.from_currency,x.to_currency,(x.effective_at AT TIME ZONE 'UTC')::date,e.display_event_id DESC) chosen
  WHERE action='select';

-- Operates only on monetary values already authorized by its calling query.
-- Results retain decimal strings across JSON and leave unknown source amounts null.
CREATE FUNCTION reporting_display_money(originals jsonb, original text, target text, on_day date)
RETURNS jsonb LANGUAGE plpgsql STABLE SET search_path=src_course,pg_temp AS $$
DECLARE selected current_display_exchange_rate%ROWTYPE; converted jsonb;
BEGIN
  IF target IS NULL THEN RETURN NULL; END IF;
  IF target NOT IN ('USD','SBD') OR original NOT IN ('USD','SBD') THEN
    RAISE EXCEPTION 'Unsupported display currency' USING ERRCODE='22023';
  END IF;
  IF original=target THEN
    RETURN jsonb_build_object('status','original','currency',target,'date',on_day,'amounts',originals);
  END IF;
  SELECT * INTO selected FROM current_display_exchange_rate
    WHERE from_currency=original AND to_currency=target AND rate_day=on_day;
  IF NOT FOUND THEN RETURN jsonb_build_object('status','missing','currency',target,'date',on_day); END IF;
  SELECT jsonb_object_agg(key,to_jsonb(round(value::numeric*selected.rate,2)::text))
    INTO converted FROM jsonb_each_text(originals);
  RETURN jsonb_build_object('status','converted','currency',target,'date',on_day,'amounts',converted,
    'source',selected.published_source,'type',selected.rate_type,'rate',selected.rate::text,'version',selected.version_no);
END $$;
