import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react';
import { safeHref, type HeaderKey, type HeaderOrder, type PageHeader, type SiteSettings } from './model';
import './headerActions.css';

export type HeaderTools = {
  selected?: HeaderKey;
  select: (key: HeaderKey) => void;
  arrange: (order: HeaderOrder) => void;
};

export function headerKey(node?: Element | null) {
  const key = node?.closest<HTMLElement>('[data-header-action]')?.dataset.headerAction;
  return key === 'login' || key === 'work' ? key : undefined;
}

export function headerLabels(settings: SiteSettings) {
  return {
    login: { text: 'SR&C log in', href: '#/login' },
    work: { text: settings.actionHref === '#/work-with-us' && settings.actionLabel === 'Get involved'
      ? 'Work With Us' : settings.actionLabel, href: settings.actionHref },
  };
}

// Only the order changes. Preview the drop using the same flex layout as visitors,
// so neither a large pointer delta nor a scaled iframe can move a link out of the bar.
export function startHeaderDrag(event: ReactPointerEvent, key: HeaderKey, tools: HeaderTools, scale = 1) {
  if (event.button !== 0 || !event.isPrimary) return;
  event.preventDefault();
  event.stopPropagation();
  const origin = event.currentTarget as HTMLElement;
  const win = origin.ownerDocument.defaultView!;
  const pointer = event.pointerId;
  const x = event.clientX, y = event.clientY;
  const bar = origin.closest<HTMLElement>('.bar-left') ??
    origin.parentElement?.querySelector('iframe')?.contentDocument?.querySelector<HTMLElement>('.bar-left');
  let next: HeaderOrder | undefined;
  origin.setPointerCapture(pointer);
  function move(e: PointerEvent) {
    if (e.pointerId !== pointer) return;
    const dx = (e.clientX - x) / scale, dy = (e.clientY - y) / scale;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
    const row = Math.abs(dx) > Math.abs(dy);
    const reverse = ((row ? dx : dy) > 0) === (key === 'login');
    next = row ? (reverse ? 'row-reverse' : 'row') : (reverse ? 'column-reverse' : 'column');
    if (bar) bar.style.flexDirection = next;
  }
  function stop() {
    bar?.style.removeProperty('flex-direction');
    win.removeEventListener('pointermove', move);
    win.removeEventListener('pointerup', end);
    win.removeEventListener('keydown', cancel);
    win.removeEventListener('blur', stop);
    origin.removeEventListener('lostpointercapture', stop);
    if (origin.hasPointerCapture(pointer)) origin.releasePointerCapture(pointer);
  }
  function end(e: PointerEvent) {
    if (e.pointerId !== pointer) return;
    stop();
    tools.select(key);
    if (next) tools.arrange(next);
  }
  function cancel(e: KeyboardEvent) { if (e.key === 'Escape') stop(); }
  win.addEventListener('pointermove', move);
  win.addEventListener('pointerup', end);
  win.addEventListener('keydown', cancel);
  win.addEventListener('blur', stop);
  origin.addEventListener('lostpointercapture', stop);
}

export function HeaderActions({ header, settings, showWork, tools }: {
  header?: PageHeader; settings: SiteSettings; showWork: boolean; tools?: HeaderTools;
}) {
  const defaults = headerLabels(settings);
  const layout = header?.layout;
  const style = { '--bar-desktop': layout?.desktop, '--bar-tablet': layout?.tablet,
    '--bar-mobile': layout?.mobile } as CSSProperties;
  return <div className="bar-left" style={style} data-custom-header={header ? true : undefined}>
    {(['login', 'work'] as const).map(key => {
      const action = header?.[key];
      if (action?.hidden || (key === 'work' && !showWork && !tools)) return null;
      return <a key={key} className={key === 'work' ? 'bar-cta' : 'bar-login'}
        href={safeHref(action?.href) ? action.href : defaults[key].href}
        data-header-action={key} data-header-edit={!!tools || undefined}
        data-header-selected={tools?.selected === key || undefined}
        draggable={tools ? false : undefined}
        onPointerDown={tools ? event => startHeaderDrag(event, key, tools) : undefined}
        onClick={tools ? event => { event.preventDefault(); tools.select(key); } : undefined}>
        {action?.text ?? defaults[key].text}
      </a>;
    })}
  </div>;
}
