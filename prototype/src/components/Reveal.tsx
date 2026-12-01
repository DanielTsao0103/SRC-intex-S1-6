import { useEffect, useRef, type ReactNode } from 'react';

/** Reveal marketing sections once; content stays readable without observer support. */
export function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const element = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = element.current;
    if (!node || typeof IntersectionObserver === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        node.dataset.visible = 'true';
        observer.disconnect();
      }
    }, { threshold: 0.08 });
    node.dataset.reveal = 'ready';
    observer.observe(node);
    return () => { observer.disconnect(); delete node.dataset.reveal; };
  }, []);
  return <div ref={element} className={`reveal ${className}`} onFocusCapture={() => {
    // Keyboard navigation must never focus content that is still visually hidden.
    if (element.current) element.current.dataset.visible = 'true';
  }}>{children}</div>;
}
