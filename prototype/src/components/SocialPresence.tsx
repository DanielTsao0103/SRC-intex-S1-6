import { useEffect, useRef, useState } from 'react';
import '../styles/social.css';
import '../styles/socialPreview.css';

/** Platform access points. Each opens a clearly labeled demo preview until SR&C creates official accounts. */
export const socialPlatforms = [
{ name: 'Instagram', href: 'https://www.instagram.com/', detail: 'Everyday moments. People and place.', icon: 'instagram', image: 'social-demo-instagram.jpg' },
{ name: 'Facebook', href: 'https://www.facebook.com/', detail: 'Community conversations and updates.', icon: 'facebook', image: 'social-demo-facebook.jpg' },
{ name: 'YouTube', href: 'https://www.youtube.com/', detail: 'Longer stories, shared with care.', icon: 'youtube', image: 'social-demo-youtube.jpg' },
{ name: 'X', href: 'https://x.com/', detail: 'Short updates. New connections.', icon: 'x', image: 'social-demo-x.jpg' },
{ name: 'LinkedIn', href: 'https://www.linkedin.com/', detail: 'Connect with our team.', icon: 'linkedin', image: 'social-demo-linkedin.jpg' },
];

type Platform = (typeof socialPlatforms)[number];

function PreviewDialog({ platform, onClose }: { platform: Platform | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (platform && !d.open) d.showModal();
    if (!platform && d.open) d.close();
  }, [platform]);
  return (
    <dialog
      ref={ref}
      className="social-demo"
      aria-label={platform ? platform.name + ' profile preview (demo data)' : 'Profile preview'}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
    >
      {platform && (
        <div className="social-demo-frame">
          <span className="social-demo-badge">Demo data</span>
          <button type="button" className="social-demo-close" onClick={onClose} autoFocus>Close</button>
          <div className="social-demo-scroll">
            <img src={import.meta.env.BASE_URL + 'images/' + platform.image} alt={'Concept of the SR&C ' + platform.name + ' profile, shown with demo data'} />
          </div>
          <p className="social-demo-note">Demo data. This is a concept of what our {platform.name} profile could look like. SR&C has not created this account yet.</p>
        </div>
      )}
    </dialog>
  );
}

export function SocialLinks() {
  const [open, setOpen] = useState<Platform | null>(null);
  return (
    <div className="footer-social">
      <ul>
        {socialPlatforms.map((p) => (
          <li key={p.name}>
            <button type="button" className="social-link" onClick={() => setOpen(p)} aria-haspopup="dialog">{p.name}</button>
          </li>
        ))}
      </ul>
      <PreviewDialog platform={open} onClose={() => setOpen(null)} />
    </div>
  );
}

export function SocialPresence() {
  const [open, setOpen] = useState<Platform | null>(null);
  return (
    <section className="social-presence" aria-labelledby="social-heading">
      <h2 id="social-heading">Follow along</h2>
      <div className="social-grid">
        {socialPlatforms.map((p) => (
          <button type="button" key={p.name} className="social-platform" onClick={() => setOpen(p)} aria-haspopup="dialog">
            <strong>{p.name}</strong>
            <span>{p.detail}</span>
          </button>
        ))}
      </div>
      <PreviewDialog platform={open} onClose={() => setOpen(null)} />
    </section>
  );
}
