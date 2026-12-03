import { useEffect, useRef } from 'react';
import type { FormErrors } from './FormControls';
export function ErrorSummary({ errors, attempt }: { errors: FormErrors; attempt: number }) {
  const summary = useRef<HTMLDivElement>(null);
  // Only submitting moves focus; editing an input must keep focus on that input.
  useEffect(() => {
    if (!attempt || !summary.current) return;
    summary.current.focus({ preventScroll: true });
    summary.current.scrollIntoView({ block: 'start' });
  }, [attempt]);
  const items = Object.entries(errors);
  if (!items.length) return null;
  return <div className="error-summary" ref={summary} tabIndex={-1} aria-labelledby="error-heading">
    <h2 id="error-heading">{items.length === 1 ? '1 field needs attention' : `${items.length} fields need attention`}</h2>
    <ul>{items.map(([id, message]) => <li key={id}><a href={`#${id}`} onClick={event => {
      // Error links focus controls instead of changing our hash-based route.
      event.preventDefault(); document.getElementById(id)?.focus();
    }}>{message}</a></li>)}</ul>
  </div>;
}
