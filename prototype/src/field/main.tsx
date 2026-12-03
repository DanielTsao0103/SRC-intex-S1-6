import { StrictMode, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './shell.css';
import { Records, type FieldView } from './Records';
import { TrainingWorkspace } from './TrainingWorkspace';
import { FieldWorkspace } from './complete/Workspace';

// Local previews should not send people to the older public-site snapshot in this checkout.
// Deployed builds retain same-host navigation, including repository-prefixed hosting.
const website = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)
  ? 'https://danieltsao0103.github.io/SRC-intex-S1-6/' : '../';

function viewForHash(): FieldView {
  const hash = window.location.hash;
  return ['', '#/field', '#records-title', '#main'].includes(hash) ? 'records'
    : ['#/field/new', '#entry-title'].includes(hash) ? 'new' : hash === '#/field/queue' ? 'queue' : 'missing';
}

// This entry deliberately imports no public-site, editor, demo store or private API data.
function FieldShell() {
  const [online, setOnline] = useState(navigator.onLine);
  const [setup, setSetup] = useState('Preparing offline opening…');
  const [view, setView] = useState(viewForHash);
  const title = useRef<HTMLHeadingElement>(null);
  const navigate = (next: FieldView) => { window.location.hash = next === 'new' ? '/field/new' : next === 'queue' ? '/field/queue' : '/field'; };
  useEffect(() => {
    const update = () => { if (window.location.hash !== '#main') setView(viewForHash()); };
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  useEffect(() => { title.current?.focus(); document.title = `${view === 'new' ? 'New entry' : view === 'queue' ? 'Review & send' : view === 'missing' ? 'Page not found' : 'Records'} | SR&C Field notes`; }, [view]);
  useEffect(() => {
    const updateConnection = () => setOnline(navigator.onLine);
    window.addEventListener('online', updateConnection);
    window.addEventListener('offline', updateConnection);
    let active = true;
    if (!import.meta.env.PROD) setSetup('Offline opening is available in the built preview.');
    else if (!('serviceWorker' in navigator)) setSetup('This browser cannot prepare offline opening.');
    else {
      // Relative scope also works under the repository prefix on GitHub Pages.
      navigator.serviceWorker.register('./sw.js', { scope: './' })
        .then(registration => {
          const installing = registration.installing;
          if (installing) installing.addEventListener('statechange', () => {
            if (active && installing.state === 'redundant') setSetup('Offline setup failed. Reconnect and reload to try again.');
          });
          return navigator.serviceWorker.ready;
        })
        .then(() => { if (active) setSetup('Ready to open offline on this browser.'); })
        .catch(() => { if (active) setSetup('Offline setup failed. Reconnect and reload to try again.'); });
    }
    return () => {
      active = false;
      window.removeEventListener('online', updateConnection);
      window.removeEventListener('offline', updateConnection);
    };
  }, []);
  return <>
    <a className="skip" href="#main" onClick={event => { event.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to main content</a>
    <div className="practice-banner">Local practice version · Drafts save on this browser. Optional text-visit connection in Review & send.</div>
    <header><a className="brand" href="./">SR&amp;C <span>Field notes</span></a><nav className="workspace-links" aria-label="Workspace shortcuts"><a href="../#/admin/field-review">Staff review</a><a href={website}>Main website <span aria-hidden="true">↗</span></a></nav></header>
    <main id="main" tabIndex={-1}>
      <h1 ref={title} tabIndex={-1}>{view === 'new' ? 'New field entry' : view === 'queue' ? 'Review & send' : view === 'missing' ? 'Field page not found' : 'Records'}</h1>
      <p className="intro">Record project visits, stories and results. Keep your work with you, even without signal.</p>
      <section className="status" aria-labelledby="offline-title"><h2 id="offline-title">Your field workspace</h2><p className="connection"><span className="connection-dot" aria-hidden="true" />{online ? 'Connection detected' : 'Offline'}</p><p role="status" aria-live="polite">{setup}</p><p>Open with a connection first to prepare offline use. Text-only test visits can connect through Review & send when the backend is enabled.</p></section>
      <Records view={view} navigate={navigate} />
      <details><summary>Add to your phone</summary><p>In Chrome on Android, open the browser menu and choose “Install app” or “Add to Home screen” when available.</p><p>Use fictional information while we complete and test the connected workflow.</p></details>
    </main>
    <footer>SR&amp;C field workspace · Local drafts · Optional test-visit delivery</footer>
  </>;
}

createRoot(document.getElementById('root')!).render(<StrictMode>{import.meta.env.VITE_FIELD_PRACTICE === 'true' ? <FieldShell /> : new URLSearchParams(location.search).get('training')==='1'?<TrainingWorkspace/>:<FieldWorkspace />}</StrictMode>);
