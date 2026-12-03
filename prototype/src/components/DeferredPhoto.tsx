import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from 'react';

/** Browsers can fetch native lazy images several screens ahead on slow links.
 * Reserve the frame and wait until it approaches the viewport before spending data. */
export function DeferredPhoto({ src, ...props }: ComponentPropsWithoutRef<'img'>) {
  const image = useRef<HTMLImageElement>(null);
  const [ready, setReady] = useState(() => typeof IntersectionObserver === 'undefined');
  useEffect(() => {
    if (ready || !image.current) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        setReady(true);
      }
    }, { rootMargin: '320px 0px' });
    observer.observe(image.current);
    return () => observer.disconnect();
  }, [ready]);
  return <img {...props} ref={image} src={ready ? src : undefined} loading="lazy"
    style={ready ? props.style : { ...props.style, opacity: 0 }} />;
}
