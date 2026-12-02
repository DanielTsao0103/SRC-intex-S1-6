SET search_path=src_course,public;

-- Preserve existing account and provider identifiers. An owner verifies the managed identity before sign-in.
ALTER TABLE account ADD COLUMN staff_enrollment text NOT NULL DEFAULT 'ready',
  ADD CONSTRAINT account_staff_enrollment_state CHECK (staff_enrollment IN ('pending','cancelled','ready')),
  ADD CONSTRAINT account_unverified_staff_disabled CHECK (staff_enrollment='ready' OR disabled_at IS NOT NULL);
