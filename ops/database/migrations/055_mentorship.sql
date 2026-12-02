-- Publishing this concept opens a staff-reviewed conversation only.
CREATE TABLE mentorship_setting (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  enabled boolean NOT NULL DEFAULT false,
  version integer NOT NULL DEFAULT 1 CHECK (version > 0)
);
INSERT INTO mentorship_setting(singleton) VALUES (true);

CREATE TABLE mentorship_interest (
  inquiry_id bigint PRIMARY KEY REFERENCES inquiry(inquiry_id) ON DELETE RESTRICT,
  interest_kind text NOT NULL CHECK (interest_kind IN ('learner', 'mentor', 'employer'))
);
