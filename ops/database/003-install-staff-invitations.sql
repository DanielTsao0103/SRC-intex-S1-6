-- Apply as the staff schema owner after 002. Existing employee links remain owner-only.
BEGIN;
SET LOCAL lock_timeout = '10s';
SET LOCAL search_path = pg_catalog;
CREATE OR REPLACE FUNCTION staff_auth.create_invited_staff(
  p_session_hash text, p_issuer text, p_subject uuid, p_username text, p_display_name text, p_role text
) RETURNS TABLE (id bigint, username text, display_name text, role text, active boolean, created_at timestamptz)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp
AS $invitation$
DECLARE new_id bigint; approving_admin bigint;
BEGIN
  -- Recheck the approving Admin after the external invitation request.
  SELECT a.id INTO approving_admin FROM staff_auth.staff_account a
    JOIN staff_auth.staff_session s ON s.account_id = a.id
    JOIN staff_auth.staff_cognito_identity i ON i.account_id = a.id
      AND i.issuer = s.cognito_issuer AND i.subject = s.cognito_subject
    WHERE s.token_hash = p_session_hash AND s.expires_at > now() AND a.role = 'Admin'
      AND a.active AND i.issuer = p_issuer FOR SHARE OF a, i, s;
  IF NOT FOUND OR p_subject IS NULL THEN
    RAISE EXCEPTION 'A linked active Admin is required' USING ERRCODE = '42501';
  END IF;
  -- No existing id is accepted. Either both new records commit or neither does.
  INSERT INTO staff_auth.staff_account AS a (username, display_name, role, password_hash, created_by)
    VALUES (p_username, p_display_name, p_role, '!', approving_admin) RETURNING a.id INTO new_id;
  INSERT INTO staff_auth.staff_cognito_identity (issuer, subject, account_id)
    VALUES (p_issuer, p_subject::text, new_id);
  RETURN QUERY SELECT a.id, a.username, a.display_name, a.role, a.active, a.created_at
    FROM staff_auth.staff_account a WHERE a.id = new_id;
END
$invitation$;
REVOKE ALL ON FUNCTION staff_auth.create_invited_staff(text,text,uuid,text,text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION staff_auth.create_invited_staff(text,text,uuid,text,text,text) TO intex_app;
COMMIT;
