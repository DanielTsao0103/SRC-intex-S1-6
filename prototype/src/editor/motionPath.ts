import type { MotionPath, MotionPoint } from './model';

/** Percentages are measured down from the viewport top. Scrolling back reverses the path. */
export function pathProgress(center: number, height: number, start: number, end: number): number {
  if (height <= 0 || start <= end) return 0;
  return Math.min(1, Math.max(0, (start - center * 100 / height) / (start - end)));
}

// Measure the resting box. Reading a transformed bounding box on every frame would let
// vertical motion alter its own trigger, especially when scrubbing slowly backwards.
export function restingTop(node: HTMLElement, view: Window): number {
  let top = -view.scrollY;
  for (let current: HTMLElement | null = node; current; current = current.offsetParent as HTMLElement | null) {
    top += current.offsetTop;
    if (current !== node) top += current.clientTop;
  }
  return top;
}

function frame(point: MotionPoint, unit: MotionPath['unit']): Keyframe {
  return {
    transform: `translate(${point.x}${unit}, ${point.y}${unit})`,
    filter: `opacity(${point.opacity / 100})`,
  };
}

/** Add to the published layout and shadows. A path can run alongside a preset entrance. */
export function createPathAnimation(node: HTMLElement, path: MotionPath, manual = false): Animation {
  const view = node.ownerDocument.defaultView!;
  const easeOut = view.getComputedStyle(node).getPropertyValue('--ease-out').trim();
  const animation = node.animate([frame(path.from, path.unit), frame(path.to, path.unit)], {
    id: 'editor-path',
    duration: path.duration,
    delay: manual || path.trigger === 'scroll' ? 0 : path.delay,
    easing: path.easing === 'ease-out' ? easeOut || 'ease-out' : path.easing,
    composite: 'add',
    fill: 'both',
  });
  animation.pause();
  animation.currentTime = 0;
  return animation;
}

/** One controller per mounted path. Timed triggers fire once, scroll paths are reversible. */
export class PathPlayback {
  readonly pair: HTMLElement | null;
  private animation?: Animation;
  private started = false;
  private lastProgress?: number;

  constructor(readonly node: HTMLElement, readonly path: MotionPath) {
    this.pair = node.matches('[data-edit-id="mission-copy"], [data-edit-id="mission-video"]')
      ? node.closest('.mission-pair') : null;
  }

  measure(view: Window) {
    const node = this.pair ?? this.node;
    const top = this.pair ? this.pair.getBoundingClientRect().top : restingTop(node, view);
    return { top, height: node.offsetHeight, width: node.offsetWidth, bottom: top + node.offsetHeight };
  }

  cancel() {
    this.animation?.cancel();
    this.animation = undefined;
    this.lastProgress = undefined;
    this.started = false;
    delete this.node.dataset.pathHidden;
  }

  update(view: Window, center: number, visible: boolean) {
    const { node, path, pair } = this;
    // Keep the transcript and player still while a visitor reads or watches.
    if (pair && (view.innerWidth <= 900 || pair.querySelector('details[open], video:not([hidden])'))) {
      if (this.animation) this.cancel();
      return;
    }
    // Keep links and video controls at rest while the keyboard is inside the group.
    // Losing focus restores the scroll position without replaying a timed entrance.
    const focus = node.ownerDocument.activeElement;
    if (focus && (pair ?? node).contains(focus) && focus.matches(':focus-visible')) {
      if (this.animation) this.cancel();
      this.started = true;
      return;
    }
    if (path.trigger !== 'scroll' && this.started) return;
    const animation = this.animation ??= createPathAnimation(node, path);
    if (path.trigger === 'scroll') {
      const progress = pathProgress(center, view.innerHeight, path.start, path.end);
      if (progress === this.lastProgress) return;
      this.lastProgress = progress;
      animation.currentTime = path.duration * progress;
      this.hidePointer((progress === 0 && !path.from.opacity) || (progress === 1 && !path.to.opacity));
      return;
    }
    const ready = path.trigger === 'load' ||
      (path.trigger === 'enter' ? visible : center <= view.innerHeight * path.start / 100);
    this.hidePointer(!ready && !path.from.opacity);
    if (ready) {
      this.started = true;
      animation.play();
      if (!path.to.opacity) void animation.finished.then(() => {
        if (this.animation === animation) this.hidePointer(true);
      }, () => {});
    }
  }

  private hidePointer(hidden: boolean) {
    if (hidden) this.node.dataset.pathHidden = 'true';
    else delete this.node.dataset.pathHidden;
  }
}
