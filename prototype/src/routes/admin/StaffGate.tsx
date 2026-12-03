import { useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { currentUser, refreshSession, sessionChecked, sessionError, subscribeAuth } from '../../data/authApi';
import '../../styles/login.css';

// The staff area needs a real signed-in employee. Production verification builds set
// VITE_REQUIRE_STAFF_LOGIN=false so the demo suites can exercise the synthetic pages.
const required = import.meta.env.VITE_REQUIRE_STAFF_LOGIN !== 'false';

export function StaffGate({ children }: { children: ReactNode }) {
  const user = useSyncExternalStore(subscribeAuth, currentUser);
  const checked = useSyncExternalStore(subscribeAuth, sessionChecked);
  const error = useSyncExternalStore(subscribeAuth, sessionError);
  useEffect(() => { if (required) refreshSession().catch(() => {}); }, []);
  if (!required || user) return <>{children}</>;
  return <div className="login-page">
    <h1 tabIndex={-1}>{error ? 'Staff area unavailable' : checked ? 'Staff sign in required' : 'Checking your sign in'}</h1>
    {error
      ? <div className="login-card login-signed-in">
        <p className="login-error" role="alert">{error}</p>
        <div className="login-actions"><button className="button-secondary" type="button" onClick={() => { refreshSession().catch(() => {}); }}>Retry connection</button></div>
      </div>
      : checked
      ? <><p className="login-lead">The staff area is for SR&amp;C employees. Sign in with the account an Admin created for you.</p>
        <div className="login-card login-signed-in"><div className="login-actions"><a className="pill pill-dark" href="#/login">Go to employee log in</a></div></div></>
      : <p className="login-lead" role="status">One moment.</p>}
  </div>;
}
