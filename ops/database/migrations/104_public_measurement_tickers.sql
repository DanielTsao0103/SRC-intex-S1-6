CREATE TABLE src_course.public_ticker_gift (
  donation_id bigint PRIMARY KEY REFERENCES src_course.donation(donation_id),
  included boolean NOT NULL,
  changed_by bigint NOT NULL REFERENCES src_course.account(account_id),
  changed_at timestamptz NOT NULL DEFAULT statement_timestamp()
);

CREATE TABLE src_course.public_ticker_inquiry_month (
  reporting_month date PRIMARY KEY CHECK (extract(day FROM reporting_month) = 1),
  lower_bound integer NOT NULL CHECK (lower_bound >= 10 AND lower_bound % 5 = 0),
  published_by bigint NOT NULL REFERENCES src_course.account(account_id),
  published_at timestamptz NOT NULL DEFAULT statement_timestamp()
);

CREATE TRIGGER public_ticker_inquiry_month_immutable
BEFORE UPDATE OR DELETE ON src_course.public_ticker_inquiry_month
FOR EACH ROW EXECUTE FUNCTION src_course.reject_history_mutation();
