-- End existing provider sessions when an operator removes or changes a verified link.
CREATE FUNCTION revoke_unlinked_identity_sessions() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  UPDATE session SET revoked_at=now()
    WHERE account_id=OLD.account_id AND authentication_method IN ('oidc_staff_mfa','oidc_public')
      AND revoked_at IS NULL;
  RETURN NULL;
END;
$$;
CREATE TRIGGER revoke_unlinked_identity_sessions
AFTER DELETE OR UPDATE ON provider_identity
FOR EACH ROW EXECUTE FUNCTION revoke_unlinked_identity_sessions();
