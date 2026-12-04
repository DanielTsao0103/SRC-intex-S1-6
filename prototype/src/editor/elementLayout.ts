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
};
// Colors are packed RGB integers. Documents contain no raw CSS declarations.
const integers = new Set(['layer', 'color', 'fill', 'weight', 'textAlign', 'blockAlign', 'font']);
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
/** Independent CSS translate/rotate preserve the site's existing animation transform. */
export function elementDeclarations(style: ElementLayout): Record<string, string> {
  const result: Record<string, string> = {};
  if (style.x !== undefined || style.y !== undefined) {
    result['--element-x'] = `${style.x ?? 0}px`;
    result['--element-y'] = `${style.y ?? 0}px`;
    result.translate = 'var(--element-x,0px) var(--element-y,0px)';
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
  if (style.width !== undefined) result['max-width'] = 'none';
  if (style.anchorX !== undefined || style.anchorY !== undefined) {
    // Placed by percentage inside its section, then nudged by any pixel offset.
    result.position = 'absolute';
    result.left = (style.anchorX ?? 50) + '%';
    result.top = (style.anchorY ?? 50) + '%';
    result.margin = '0';
    result['max-width'] = '96%';
    result.translate = 'calc(-50% + var(--element-x,0px)) calc(-50% + var(--element-y,0px))';
  }
  return result;
}
export function elementRules(selector: string, layouts: ElementLayouts): string {
  const rule = (style: ElementLayout | undefined) =>
    style && Object.keys(style).length
      ? `${selector}{${Object.entries(elementDeclarations(style))
          .map(([k, v]) => `${k}:${v}!important`)
          .join(';')};box-sizing:border-box}`
      : '';
  // Merge inherited values before serialization so changing only x never resets y.
  // Auto margins ignore inline boxes, so aligned links and labels become block-level.
  const aligned = [layouts.desktop, layouts.tablet, layouts.mobile].some(style => style?.blockAlign !== undefined);
  const place = aligned
    ? `${selector}:is(a,button){display:flex!important}${selector}:not(a,button,h1,h2,h3,h4,p,li,div){display:block!important}`
    : '';
  return (
    place +
    rule(layouts.desktop) +
    `@media(max-width:1024px){${layouts.tablet ? rule(effectiveLayout(layouts, 'tablet')) : ''}}@media(max-width:600px){${layouts.mobile ? rule(effectiveLayout(layouts, 'mobile')) : ''}}`
  );
}
