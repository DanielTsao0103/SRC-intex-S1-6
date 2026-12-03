// Only a newly created Cognito identity can be linked by the app. Existing accounts
// require a verified owner link, even if their names or email addresses match.
import { AdminCreateUserCommand, CognitoIdentityProviderClient } from '@aws-sdk/client-cognito-identity-provider';
import { ROLES, USERNAME_PATTERN } from './auth.mjs';

export function createStaffInvitation({ config, query,
  client = new CognitoIdentityProviderClient({ region: config.poolId.split('_')[0], maxAttempts: 1 }),
}) {
  return async (body, adminSessionHash) => {
    const { username, email, displayName = '', role } = body;
    const fields = {};
    if (typeof username !== 'string' || !USERNAME_PATTERN.test(username)) fields.username = 'Enter a valid staff username.';
    if (typeof displayName !== 'string' || displayName.length > 80) fields.displayName = 'Use up to 80 characters.';
    if (!ROLES.includes(role)) fields.role = 'Choose a staff role.';
    if (typeof email !== 'string' || email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) fields.email = 'Enter the employee’s work email.';
    if (Object.keys(fields).length || body.password !== undefined) return { status: 422, code: 'validation', fields };

    // Check the local directory and migration before asking Cognito to email anything.
    const { rows: [check] } = await query(`SELECT
      EXISTS (SELECT FROM staff_account WHERE lower(username) = lower($1)) AS taken,
      has_function_privilege(to_regprocedure('staff_auth.create_invited_staff(text,text,uuid,text,text,text)'), 'EXECUTE') AS ready`, [username]);
    const conflict = { status: 409, code: 'conflict', fields: { username: 'This username already exists. Ask the identity administrator to check the existing account.' } };
    if (check.taken) return conflict;
    if (!check.ready) return { status: 503, code: 'invites_unavailable' };

    // Cognito generates and delivers the temporary password directly. Never resend
    // automatically or infer an identity from the employee's email address.
    let user;
    try {
      const response = await client.send(new AdminCreateUserCommand({
        UserPoolId: config.poolId, Username: username, DesiredDeliveryMediums: ['EMAIL'],
        UserAttributes: [{ Name: 'email', Value: email }],
      }), { abortSignal: AbortSignal.timeout(9000) });
      user = response.User;
    } catch (error) {
      if (error.name === 'UsernameExistsException') return conflict;
      if (['AccessDeniedException', 'NotAuthorizedException'].includes(error.name)) return { status: 503, code: 'invites_unavailable' };
      return { status: 503, code: 'invitation_unconfirmed' };
    }
    const subject = user?.Attributes?.find(field => field.Name === 'sub')?.Value;
    if (!user?.Enabled || user.UserStatus !== 'FORCE_CHANGE_PASSWORD'
        || user.Username?.toLowerCase() !== username.toLowerCase()
        || !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(subject ?? '')) {
      return { status: 503, code: 'invitation_unconfirmed' };
    }
    try {
      const { rows: [account] } = await query(
        'SELECT id, username, display_name, role, active, created_at FROM staff_auth.create_invited_staff($1,$2,$3,$4,$5,$6)',
        [adminSessionHash, config.issuer, subject, username, displayName, role]);
      if (account) return { status: 201, account };
    } catch { /* Do not resend, delete or adopt a provider identity after an uncertain write. */ }
    return { status: 503, code: 'invitation_unconfirmed' };
  };
}
