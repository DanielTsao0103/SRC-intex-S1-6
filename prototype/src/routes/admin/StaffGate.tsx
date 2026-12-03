import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { focusAdminHeading } from '../../app/focusAdminHeading';
import { currentUser, publicAccountsEnabled, refreshSession, subscribeAuth, takeStaffDestination } from '../../data/authApi';
import { PublicAccount } from '../public/PublicAccount';
import { Login } from '../public/Login';

// The staff area needs a real signed-in employee. Production verification builds set
// VITE_REQUIRE_STAFF_LOGIN=false so the demo suites can exercise the synthetic pages.
const required = import.meta.env.VITE_REQUIRE_STAFF_LOGIN !== 'false';

export function StaffGate({ children, embedded = false, onSession }: {
  children?: ReactNode; embedded?: boolean; onSession?: (active: boolean) => void;
}) {
  const loginRoute = children === undefined;
  const checkSession = required || loginRoute;
  const publicAccounts = useSyncExternalStore(subscribeAuth, publicAccountsEnabled);
  const user = useSyncExternalStore(subscribeAuth, currentUser);
  const [checked, setChecked] = useState(false);
  const showedForm = useRef(false);
  useEffect(() => {
    if (!checkSession) return;
    let active = true;
    void refreshSession().catch(() => {}).finally(() => { if (active) setChecked(true); });
    return () => { active = false; };
  }, [checkSession]);

  useEffect(() => {
    // Replace the login entry so Back returns to the page visited before sign-in.
    if (!checked) return;
    if (loginRoute && user) {
      // An overlay never added a history entry. Preserve the underlying public page for Back.
      if (embedded) window.location.hash = '/admin';
      else window.location.replace(takeStaffDestination());
      return;
    }
    if (embedded) return;
    // A session check can change the page heading without changing its hash.
    const heading = document.querySelector('main h1');
    if (heading) document.title = `${heading.textContent} | SR&C prototype`;
    if (user && showedForm.current) focusAdminHeading();
    showedForm.current = !user;
  }, [loginRoute, checked, user, embedded]);

  if (!checkSession) return <>{children}</>;
  if (!checked) return <p className="login-page" role="status">Checking your sign-in…</p>;
  if (!user && loginRoute && publicAccounts) return <PublicAccount embedded={embedded} onSession={onSession} />;
  if (!user) return <Login embedded={embedded} />;
  return <>{children}</>;
}
