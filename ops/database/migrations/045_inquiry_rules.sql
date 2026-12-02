-- The local working calendar is explicit and editable. No holiday dates are assumed.
CREATE TABLE inquiry_calendar (
 singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton), timezone text NOT NULL, holidays date[] NOT NULL,
 backup_account_id bigint REFERENCES account, version integer NOT NULL DEFAULT 1
);
INSERT INTO inquiry_calendar(singleton,timezone,holidays) VALUES(true,'UTC','{}');
CREATE TABLE inquiry_routing (
 inquiry_type_code text PRIMARY KEY REFERENCES inquiry_type, owner_account_id bigint REFERENCES account
);
CREATE FUNCTION inquiry_reply_deadline(received timestamptz, zone text, holidays date[]) RETURNS timestamptz
LANGUAGE plpgsql STABLE AS $$
DECLARE local_time timestamp := received AT TIME ZONE zone; working integer := 0;
BEGIN
 WHILE working < 5 LOOP
   local_time := local_time + interval '1 day';
   IF extract(isodow from local_time) <= 5 AND NOT (local_time::date = ANY(holidays)) THEN working := working + 1; END IF;
 END LOOP;
 RETURN local_time AT TIME ZONE zone;
END $$;
ALTER TABLE inquiry_contact ADD COLUMN archived_at timestamptz;
CREATE INDEX inquiry_event_response ON inquiry_status_event(inquiry_id) WHERE staff_response;
