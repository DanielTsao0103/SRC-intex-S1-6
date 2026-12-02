-- Only this operation may create an OIDC subject link from the application runtime.
-- Every successful call creates a fresh public-only account. Existing accounts cannot be linked here.
CREATE FUNCTION src_course.register_oidc_public(verified_issuer text, verified_subject text, verified_email text, display_name text)
RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,pg_temp AS $$
DECLARE
  new_person bigint;
  new_account bigint;
BEGIN
  IF verified_issuer IS NULL OR verified_subject IS NULL OR verified_email IS NULL OR display_name IS NULL
    OR length(verified_issuer) NOT BETWEEN 1 AND 2048 OR length(verified_subject) NOT BETWEEN 1 AND 255
    OR length(verified_email) NOT BETWEEN 3 AND 254 OR verified_email <> lower(verified_email)
    OR verified_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    OR length(trim(display_name)) NOT BETWEEN 1 AND 150 THEN
    RAISE EXCEPTION 'Invalid public account fields' USING ERRCODE='23514';
  END IF;
  INSERT INTO src_course.person(person_ref,full_name,email,created_at)
    VALUES(gen_random_uuid()::text,display_name,verified_email,now()) RETURNING person_id INTO new_person;
  INSERT INTO src_course.account(person_id,auth_subject,login_email,created_at)
    VALUES(new_person,'oidc-public:' || gen_random_uuid()::text,verified_email,now()) RETURNING account_id INTO new_account;
  INSERT INTO src_course.provider_identity(issuer,subject,account_id) VALUES(verified_issuer,verified_subject,new_account);
  RETURN new_account;
END;
$$;
REVOKE ALL ON FUNCTION src_course.register_oidc_public(text,text,text,text) FROM PUBLIC;
