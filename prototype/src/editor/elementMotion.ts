import { useLayoutEffect } from 'react';
import type { ElementMotion, MotionStep, PageDocument } from './model';

type Phase = keyof ElementMotion;
const preference = '(prefers-reduced-motion: reduce)';
const moving = new WeakMap<HTMLElement, Animation>();

/** Add to the existing filter and transform, preserving shadows, hover and authored geometry. */
export function playMotion(
  node: HTMLElement, phase: Phase, step: MotionStep, scrolling = false,
): Animation | undefined {
  const view = node.ownerDocument.defaultView;
  moving.get(node)?.cancel();
  if (!view || !node.animate || view.matchMedia?.(preference).matches || node.matches(':focus-within')) return;
  const distance = step.distance ?? 24;
  const offset = phase === 'enter' ? distance : -distance;
  const transforms = {
    up: `translateY(${offset}px)`,
    down: `translateY(${-offset}px)`,
    left: `translateX(${offset}px)`,
    right: `translateX(${-offset}px)`,
    zoom: 'scale(.95)',
    fade: 'none',
  };
  const away = { transform: transforms[step.effect], filter: 'opacity(0)' };
  const resting = { transform: 'none', filter: 'opacity(1)' };
  const easing = view.getComputedStyle(node).getPropertyValue('--ease-out').trim();
  const animation = node.animate(phase === 'enter' ? [away, resting] : [resting, away], {
    id: 'editor-' + phase,
    composite: 'add',
    duration: step.duration,
    delay: step.delay,
    easing: easing || 'cubic-bezier(.16, 1, .3, 1)',
    // If scrolling stops mid-departure, ease back to readable content rather
    // than hiding a live link or snapping it back. Fully offscreen runs cancel.
    direction: phase === 'exit' && scrolling ? 'alternate' : 'normal',
    iterations: phase === 'exit' && scrolling ? 2 : 1,
    fill: 'backwards',
  });
  moving.set(node, animation);
  return animation;
}

interface Target {
  node: HTMLElement;
  motion: ElementMotion;
  visible: boolean;
  played: boolean;
  leaving: number;
  rest?: { top: number; height: number; width: number };
}

/** Inspect mode stays still. Preview mode and published pages share the same scroll behavior. */
export function useElementMotion(
  page: PageDocument,
  sections: Map<string, HTMLDivElement>,
  inspecting: boolean,
) {
  useLayoutEffect(() => {
    if (inspecting) return;
    const targets: Target[] = [];
    for (const section of page.sections) {
      const root = sections.get(section.id);
      if (!root || !section.elements) continue;
      for (const [id, value] of Object.entries(section.elements)) {
        if (!value.motion) continue;
        const node = root.querySelector<HTMLElement>(`[data-edit-id="${id}"]`);
        if (node && !node.closest('.visually-hidden')) {
          targets.push({ node, motion: value.motion, visible: false, played: false, leaving: 0 });
        }
      }
    }
    const view = targets[0]?.node.ownerDocument.defaultView;
    if (!view || !targets[0].node.animate) return;
    const media = window.matchMedia(preference);
    const surface = view.frameElement?.parentElement?.querySelector('.canvas-input');
    let previous = view.scrollY;
    let frame = 0;
    function measure() {
      frame = 0;
      if (!view || media.matches) return;
      const direction = Math.sign(view.scrollY - previous);
      previous = view.scrollY;
      const height = view.innerHeight;
      // Batch layout reads before starting any animations. No per-frame work at rest.
      const scrollY = view.scrollY;
      const bounds = targets.map((target) => {
        // Never let a slide carry its own measurement across the viewport edge.
        if (target.rest && moving.get(target.node)?.playState === 'running') {
          const top = target.rest.top - scrollY;
          return { ...target.rest, top, bottom: top + target.rest.height };
        }
        const box = target.node.getBoundingClientRect();
        target.rest = { top: box.top + scrollY, height: box.height, width: box.width };
        return box;
      });
      targets.forEach((target, i) => {
        const { node, motion } = target;
        const rect = bounds[i];
        const visible = rect.height > 0 && rect.width > 0 && rect.bottom > 0 && rect.top < height;
        if (!visible) {
          if (target.visible) moving.get(node)?.cancel();
          target.visible = false;
          target.leaving = 0;
          return;
        }
        const arriving = !target.visible;
        target.visible = true;
        if (node.matches(':focus-within')) return;
        if (arriving && motion.enter && (!target.played || motion.exit)) {
          target.played = true;
          playMotion(node, 'enter', motion.enter);
          return;
        }
        if (!direction || !motion.exit) return;
        if (target.leaving && target.leaving !== direction) {
          moving.get(node)?.cancel();
          target.leaving = 0;
        }
        // Only depart after being seen. A tall image should stay still until its trailing edge approaches.
        const band = Math.min(height * 0.2, Math.max(48, rect.height));
        const leaving = direction > 0
          ? rect.top < 0 && rect.bottom <= band
          : rect.bottom > height && rect.top >= height - band;
        if (!leaving) target.leaving = 0;
        else if (!arriving && !target.leaving) {
          target.leaving = direction;
          playMotion(node, 'exit', motion.exit, true);
        }
      });
    }
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(measure); };
    const stop = (event: Event) => {
      const node = event.currentTarget as HTMLElement;
      moving.get(node)?.cancel();
    };
    const reset = () => {
      for (const { node } of targets) moving.get(node)?.cancel();
      if (!media.matches) schedule();
    };
    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
    for (const { node, motion } of targets) {
      if (motion.enter) node.dataset.customEntrance = 'true';
      node.addEventListener('focusin', stop);
      node.addEventListener('pointerdown', stop);
      resize?.observe(node);
    }
    // WebKit routes sandboxed canvas scrolling through a host-side overlay.
    surface?.addEventListener('scroll', schedule, { passive: true });
    view.addEventListener('scroll', schedule, { passive: true });
    view.addEventListener('resize', schedule);
    media.addEventListener('change', reset);
    measure();
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      resize?.disconnect();
      surface?.removeEventListener('scroll', schedule);
      view.removeEventListener('scroll', schedule);
      view.removeEventListener('resize', schedule);
      media.removeEventListener('change', reset);
      for (const { node } of targets) {
        moving.get(node)?.cancel();
        delete node.dataset.customEntrance;
        node.removeEventListener('focusin', stop);
        node.removeEventListener('pointerdown', stop);
      }
    };
  }, [page, sections, inspecting]);
}
