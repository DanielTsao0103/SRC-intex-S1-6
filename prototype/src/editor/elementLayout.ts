import type { Breakpoint } from './model';

/** Only numeric presentation properties are accepted by imports and the AI bridge. */
export interface ElementLayout {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  fontSize?: number;
  rotate?: number;
  opacity?: number;
  radius?: number;
  layer?: number;
  color?: number;
  fill?: number;
  weight?: number;
  lineHeight?: number;
  tracking?: number;
  paddingX?: number;
  paddingY?: number;
  textAlign?: number;
  /** 0 left, 1 center, 2 right. Places the whole block, so it stays put on every screen size. */
  blockAlign?: number;
  /** Index into fontChoices. 0 is the site font. */
  font?: number;
  focalX?: number;
  focalY?: number;
  zoom?: number;
  /** Percent across and down the section. Scales with the section, so a centered item stays centered. */
  anchorX?: number;
  anchorY?: number;
  /** 1 stretches the item edge to edge across the screen, 0 keeps it inside the page padding. */
  bleed?: number;
  /** 0 square, 1 rounded, 2 arch, 3 pill, 4 circle. An explicit corner radius wins. */
  shape?: number;
  /** A transparent color laid over a photo: packed RGB, and its strength from 0 to 1. */
  wash?: number;
  washOpacity?: number;
}
export type ElementLayouts = Partial<Record<Breakpoint, ElementLayout>>;
export const layoutBounds: Record<keyof ElementLayout, readonly [number, number]> = {
  x: [-2400, 2400],
  y: [-3000, 3000],
  width: [8, 2400],
  height: [8, 3000],
  fontSize: [8, 240],
  rotate: [-180, 180],
  opacity: [0, 1],
  radius: [0, 500],
  layer: [-10, 30],
  color: [0, 0xffffff],
  fill: [0, 0xffffff],
  weight: [100, 900],
  lineHeight: [0.8, 3],
  tracking: [-4, 20],
  paddingX: [0, 200],
  paddingY: [0, 200],
  textAlign: [0, 2],
  blockAlign: [0, 2],
  font: [0, 3],
  focalX: [0, 100],
  focalY: [0, 100],
  zoom: [100, 300],
  anchorX: [0, 100],
  anchorY: [0, 100],
  bleed: [0, 1],
  shape: [0, 4],
  wash: [0, 0xffffff],
  washOpacity: [0, 1],
};
// Colors are packed RGB integers. Documents contain no raw CSS declarations.
const integers = new Set(['shape', 'wash', 'bleed', 'layer', 'color', 'fill', 'weight', 'textAlign', 'blockAlign', 'font']);
/** Fixed list so documents store a number, never raw CSS. */
export const fontChoices = [
  { name: 'Site font', css: 'Figtree, sans-serif' },
  { name: 'Rounded', css: "'M PLUS Rounded 1c', Figtree, sans-serif" },
  { name: 'Classic serif', css: 'Georgia, "Times New Roman", serif' },
  { name: 'Typewriter', css: '"Courier New", Courier, monospace' },
] as const;
export const hexColor = (rgb: number): string => '#' + rgb.toString(16).padStart(6, '0');
export const breakpointFor = (width: number): Breakpoint =>
  width <= 600 ? 'mobile' : width <= 1024 ? 'tablet' : 'desktop';
export function effectiveLayout(value: ElementLayouts | undefined, breakpoint: Breakpoint): ElementLayout {
  return {
    ...value?.desktop,
    ...(breakpoint !== 'desktop' ? value?.tablet : {}),
    ...(breakpoint === 'mobile' ? value?.mobile : {}),
  };
}
export function bounded(key: keyof ElementLayout, value: number): number {
  const n = Math.max(layoutBounds[key][0], Math.min(layoutBounds[key][1], value));
  return integers.has(key) ? Math.round(n) : Math.round(n * 100) / 100;
}
export function validElementLayouts(value: unknown, elementId?: string, picture = false): boolean {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  return Object.entries(value).every(
    ([breakpoint, style]) =>
      ['desktop', 'tablet', 'mobile'].includes(breakpoint) &&
      !!style &&
      typeof style === 'object' &&
      !Array.isArray(style) &&
      // A point is one override. Never mix axes from different viewports.
      (Object.hasOwn(style, 'focalX') === Object.hasOwn(style, 'focalY')) &&
      (!Object.hasOwn(style, 'zoom') || Object.hasOwn(style, 'focalX')) &&
      (!Object.hasOwn(style, 'focalX') || elementId === 'field-image' || picture) &&
      Object.entries(style).every(
        ([key, n]) =>
          Object.hasOwn(layoutBounds, key) &&
          typeof n === 'number' &&
          Number.isFinite(n) &&
          (!integers.has(key) || Number.isInteger(n)) &&
          n >= layoutBounds[key as keyof ElementLayout][0] &&
          n <= layoutBounds[key as keyof ElementLayout][1],
      ),
  );
}
export const shapeNames = ['Square', 'Rounded', 'Arch', 'Pill', 'Circle'] as const;
const shapeRadius = ['0', '24px', '999px 999px 0 0', '999px', '50%'];
/** Offsets are designed on a 1280 px desktop. Beyond that they stay put; below it they shrink with the window,
 * so a block moved on the desktop keeps the same place in the layout on a laptop, tablet or phone. */
const scaled = (px: number) => px === 0 ? '0px' : `${px > 0 ? 'min' : 'max'}(${px}px,${(px / 12.8).toFixed(3)}vw)`;
/** Independent CSS translate/rotate preserve the site's existing animation transform. */
export function elementDeclarations(style: ElementLayout): Record<string, string> {
  const result: Record<string, string> = {};
  if (style.x !== undefined || style.y !== undefined) {
    result['--element-x'] = `${style.x ?? 0}px`;
    result['--element-y'] = `${style.y ?? 0}px`;
    result.translate = `${scaled(style.x ?? 0)} ${scaled(style.y ?? 0)}`;
  }
  for (const key of ['width', 'height', 'fontSize', 'radius'] as const)
    if (style[key] !== undefined)
      result[{ width: 'width', height: 'height', fontSize: 'font-size', radius: 'border-radius' }[key]] =
        `${style[key]}px`;
  // Scale around the focus, then clip back to the original rectangle. This
  // keeps the frame stationary even when its parent also contains text.
  if (style.zoom && style.focalX !== undefined && style.focalY !== undefined) {
    const k = 1 - 100 / style.zoom;
    const x = style.focalX, y = style.focalY;
    result.scale = String(style.zoom / 100);
    result['transform-origin'] = x + '% ' + y + '%';
    result['clip-path'] = 'inset(' + [y, 100-x, 100-y, x].map(n => k*n + '%').join(' ') + ')';
  }
  if (style.focalX !== undefined && style.focalY !== undefined)
    result['object-position'] = `${style.focalX}% ${style.focalY}%`;
  if (style.rotate !== undefined) result.rotate = `${style.rotate}deg`;
  if (style.opacity !== undefined) result.opacity = String(style.opacity);
  if (style.layer !== undefined) {
    result['z-index'] = String(style.layer);
    result.translate ??= 'var(--element-x,0px) var(--element-y,0px)';
  }
  if (style.color !== undefined) result.color = hexColor(style.color);
  if (style.fill !== undefined) {
    result['background-color'] = hexColor(style.fill);
    // A solid fill must replace the original gradient or photo wash to be visible.
    result['background-image'] = 'none';
  }
  if (style.weight !== undefined) result['font-weight'] = String(style.weight);
  if (style.tracking !== undefined) result['letter-spacing'] = style.tracking + 'px';
  if (style.lineHeight !== undefined) result['line-height'] = String(style.lineHeight);
  if (style.textAlign !== undefined) result['text-align'] = ['left', 'center', 'right'][style.textAlign];
  if (style.font !== undefined) result['font-family'] = fontChoices[style.font].css;
  if (style.blockAlign !== undefined) {
    // Auto margins place the block itself, so it follows the layout on any screen size.
    result['margin-inline'] = ['0 auto', 'auto', 'auto 0'][style.blockAlign];
    result['justify-self'] = ['start', 'center', 'end'][style.blockAlign];
    result['align-self'] = ['flex-start', 'center', 'flex-end'][style.blockAlign];
    if (style.width === undefined) result.width = 'fit-content';
  }
  if (style.paddingX !== undefined) result['padding-inline'] = style.paddingX + 'px';
  if (style.paddingY !== undefined) result['padding-block'] = style.paddingY + 'px';
  // Changing a color or moving text must not remove its natural line wrap.
  if (style.width !== undefined) result['max-width'] = '100%';
  if (style.shape !== undefined && style.radius === undefined)
    result['border-radius'] = shapeRadius[style.shape] ?? '0';
  // Photos keep their proportions when resized, instead of stretching.
  if (style.width !== undefined || style.height !== undefined) result['object-fit'] = 'cover';
  if (style.bleed === 1 && style.anchorX === undefined && style.anchorY === undefined) {
    // Break out of the page padding and span the whole screen, square at the edges.
    result.width = '100vw';
    result['max-width'] = '100vw';
    result['margin-inline'] = 'calc(50% - 50vw)';
    result['border-radius'] = '0';
    result['box-sizing'] = 'border-box';
    if (style.height === undefined) result['aspect-ratio'] = '16 / 7';
  }
  if (style.anchorX !== undefined || style.anchorY !== undefined) {
    // Placed by percentage inside its section, then nudged by any pixel offset.
    result.position = 'absolute';
    result.left = (style.anchorX ?? 50) + '%';
    result.top = (style.anchorY ?? 50) + '%';
    result.margin = '0';
    result['max-width'] = '96%';
    result.translate = 'calc(-50% + var(--element-x,0px)) calc(-50% + var(--element-y,0px))';
    if (style.bleed === 1) {
      result.width = '100%';
      result.left = '0';
      result['max-width'] = '100%';
      result['border-radius'] = '0';
      result.translate = 'var(--element-x,0px) calc(-50% + var(--element-y,0px))';
    }
  }
  return result;
}
/** Backgrounds for a box: a photo under an optional color wash. Bands paint it on a pseudo-element that spans the screen. */
export function backdropRules(selector: string, src: string, layouts: ElementLayouts): string {
  const style = layouts.desktop;
  const wash = style?.wash !== undefined ? hexColor(style.wash) : undefined;
  const alpha = Math.round((style?.washOpacity ?? 0.4) * 255).toString(16).padStart(2, '0');
  const layer = (wash ? `linear-gradient(${wash}${alpha},${wash}${alpha}),` : '') + `url("${src}")`;
  const paint = `background-image:${layer}!important;background-size:cover!important;background-position:center!important;background-repeat:no-repeat!important`;
  return (
    `${selector}:not([data-band]){${paint}}` +
    `${selector}[data-band]{box-shadow:none!important;position:relative!important;isolation:isolate}` +
    `${selector}[data-band]::before{content:'';position:absolute;inset:-400px -100vmax;z-index:-1;pointer-events:none;${paint}}`
  );
}
/** A photo that goes edge to edge must not be cut off by a frame around it that hides overflow. */
const clearClip = (selector: string) => {
  const at = selector.lastIndexOf(' [data-edit-id');
  return at < 0 ? '' : `${selector.slice(0, at)} :has(>${selector.slice(at + 1)}){overflow:visible!important}`;
};
const decls = (map: Record<string, string>) => Object.entries(map).map(([k, v]) => `${k}:${v}!important`).join(';');
export function elementRules(selector: string, layouts: ElementLayouts, image?: string): string {
  const rule = (style: ElementLayout | undefined) =>
    style && Object.keys(style).length
      ? `${selector}[data-band]{${style.fill !== undefined ? `box-shadow:0 0 0 100vmax ${hexColor(style.fill)}!important;` : ''}}` +
        // A band's color and photo already reach the screen edges, so edge to edge never widens its text.
        `${selector}{${decls(elementDeclarations({ ...style, bleed: 0 }))};box-sizing:border-box}` +
        (style.bleed === 1
          ? clearClip(selector) + `${selector}:not([data-band])>:is(img,picture,video,figure,a,div){width:100%!important;max-width:none!important;border-radius:0!important}${selector}:not([data-band])>:is(img,picture,video){height:100%!important;object-fit:cover!important}` +
            `${selector}:not([data-band]){${decls(Object.fromEntries(Object.entries(elementDeclarations(style)).filter(([k, v]) => elementDeclarations({ ...style, bleed: 0 })[k] !== v)))}}`
          : '')
      : '';
  // Merge inherited values before serialization so changing only x never resets y.
  // Auto margins ignore inline boxes, so aligned links and labels become block-level.
  const aligned = [layouts.desktop, layouts.tablet, layouts.mobile].some(style => style?.blockAlign !== undefined);
  const place = aligned
    ? `${selector}:is(a,button){display:flex!important}${selector}:not(a,button,h1,h2,h3,h4,p,li,div){display:block!important}`
    : '';
  const wash = image ? null : washFilter(selector, layouts);
  // Centered text inside a width-capped wrapper (the intro deck) centers the wrapper too, so it matches at every size.
  const at = selector.lastIndexOf(' [data-edit-id');
  const centered = at > 0 && [layouts.desktop, layouts.tablet, layouts.mobile].some(style => style?.textAlign === 1)
    ? `${selector.slice(0, at)} .story-deck:has(>${selector.slice(at + 1)}){margin-inline:auto!important}`
    : '';
  return (
    centered +
    (image ? backdropRules(selector, image, layouts) : '') +
    (wash ? `${selector}{filter:url(#${wash.id})!important}` : '') +
    place +
    rule(layouts.desktop) +
    `@media(max-width:1024px){${layouts.tablet ? rule(effectiveLayout(layouts, 'tablet')) : ''}}@media(max-width:600px){${layouts.mobile ? rule(effectiveLayout(layouts, 'mobile')) : ''}}`
  );
}

const washHash = (text: string) => {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
};
/** A color wash is an SVG filter, so it also tints photos and follows their rounded corners. */
export function washFilter(selector: string, layouts: ElementLayouts): { id: string; color: string; opacity: number } | null {
  const style = layouts.desktop;
  if (style?.wash === undefined || !(style.washOpacity ?? 0.4)) return null;
  return { id: 'wash-' + washHash(selector), color: hexColor(style.wash), opacity: style.washOpacity ?? 0.4 };
}
