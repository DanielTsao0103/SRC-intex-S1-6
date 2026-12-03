import { bounded, effectiveLayout, type ElementLayout } from './elementLayout';
import type { Breakpoint, ElementMotion, ElementValue, SectionData } from './model';
import type { ElementSelection } from './PageComposer';

export function canCombine(item: ElementSelection) {
  return item.kind !== 'image' && !item.screenReaderOnly;
}

/** Never apply offsets twice by selecting both a wrapper and its contents. */
export function independent(items: ElementSelection[]) {
  return items.filter((item) => !items.some((child) => child.parents?.includes(item.id)));
}

export function members(section: SectionData, id: string): string[] {
  return section.groups?.find(group => group.includes(id)) ?? [id];
}

export function withoutMembers(groups: string[][] = [], removed: string[]) {
  return groups.map(group => group.filter(id => !removed.includes(id))).filter(group => group.length > 1);
}

/** Clamp the whole selection to the member with the least travel remaining.
 * Writing just the moved axes preserves inherited tablet and mobile values. */
export function moveLayers(section: SectionData, ids: string[], bp: Breakpoint, delta: ElementLayout) {
  const patches: Record<string, ElementLayout> = {};
  const positions = ids.map(id => effectiveLayout(section.elements?.[id]?.layout, bp));
  for (const axis of ['x', 'y'] as const) {
    const proposed = delta[axis];
    if (proposed === undefined) continue;
    const amount = positions.reduce((n, position) => {
      const start = position[axis] ?? 0;
      return bounded(axis, start + n) - start;
    }, proposed);
    ids.forEach((id, index) => {
      const patch = patches[id] ??= {};
      patch[axis] = bounded(axis, (positions[index][axis] ?? 0) + amount);
    });
  }
  return patches;
}

export function applyPositions(section: SectionData, bp: Breakpoint, patches: Record<string, ElementLayout>) {
  const elements = { ...section.elements };
  for (const [id, patch] of Object.entries(patches)) {
    const value = elements[id];
    elements[id] = {
      ...value, layout: { ...value?.layout, [bp]: { ...value?.layout?.[bp], ...patch } },
    };
  }
  return elements;
}

/** An edit to one phase leaves each member's other phases intact. */
export function applyMotion(section: SectionData, ids: string[], value?: ElementMotion, phase?: keyof ElementMotion) {
  const elements = { ...section.elements };
  for (const id of ids) {
    const next = { ...elements[id] };
    const motion = { ...(phase ? next.motion : value) };
    if (phase) {
      if (value?.[phase] !== undefined) Object.assign(motion, { [phase]: value[phase] });
      else delete motion[phase];
    }
    if (Object.keys(motion).length) next.motion = motion;
    else delete next.motion;
    if (Object.keys(next).length) elements[id] = next;
    else delete elements[id];
  }
  return Object.keys(elements).length ? elements : undefined;
}

/** Only copy authored appearance and motion. Keep the destination's position,
 * dimensions, photo framing, link, accessible name and reading order intact. */
export function appearance(value?: ElementValue): ElementValue {
  const result: ElementValue = {};
  for (const bp of ['desktop', 'tablet', 'mobile'] as const) {
    const layout = { ...value?.layout?.[bp] };
    for (const key of ['x', 'y', 'width', 'height', 'layer', 'focalX', 'focalY'] as const) delete layout[key];
    if (Object.keys(layout).length) result.layout = { ...result.layout, [bp]: layout };
  }
  if (value?.motion) result.motion = value.motion;
  return result;
}

export function withAppearance(value: ElementValue | undefined, style: ElementValue): ElementValue {
  const result = { ...value };
  if (style.motion) result.motion = { ...value?.motion, ...style.motion };
  for (const bp of ['desktop', 'tablet', 'mobile'] as const) {
    const patch = style.layout?.[bp];
    if (patch) result.layout = { ...result.layout, [bp]: { ...value?.layout?.[bp], ...patch } };
  }
  return result;
}
