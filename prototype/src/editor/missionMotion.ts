import type { MotionPath } from './model';

/** Both columns follow the center of the same row. The gap is 6% of its width,
 * so moving the left column 56% of itself starts it in the middle. */
export function getDefaultPath(pageId: string, slot: string, id: string): MotionPath | undefined {
  if (pageId !== 'home' || slot !== 'intro' || (id !== 'mission-copy' && id !== 'mission-video')) return;
  const video = id === 'mission-video';
  return {
    trigger: 'scroll',
    unit: '%',
    from: { x: video ? 106 : 56, y: 0, opacity: video ? 0 : 100 },
    to: { x: 0, y: 0, opacity: 100 },
    start: 84, end: 48, duration: 800, delay: 0, easing: 'ease-in-out',
  };
}
