import type { SectionData } from './model';
import { useContext } from 'react';
import { useMediaLibrary } from './ImageLibrary';
import { HighlightsContext } from '../data/SiteNumbersContext';
import { useSiteNumbers } from '../data/SiteNumbersContext';
import './copiedElements.css';

/** Copies and added items have their own editable text, link, picture and layout. Keep them
 * in flow so that a narrow viewport never stacks one on top of the original. */
export function CopiedElements({ section }: { section: SectionData }) {
  const { resolve } = useMediaLibrary();
  const highlights = useContext(HighlightsContext) as Record<string, { amount: number; month: string; lowerBound: boolean } | undefined>;
  const numbers = useSiteNumbers() as unknown as Record<string, number | undefined>;
  const copies = Object.entries(section.elements ?? {}).filter(([, value]) => value.copy);
  if (!copies.length) return null;
  const placed = (value: { layout?: Record<string, { anchorX?: number; anchorY?: number }> }) =>
    Object.values(value.layout ?? {}).some(layout => layout.anchorX !== undefined || layout.anchorY !== undefined);
  const flow = copies.filter(([, value]) => !placed(value));
  const overlay = copies.filter(([, value]) => placed(value));
  const render = (list: typeof copies) => list.map(([id, value]) => {
        const props = { 'data-edit-id': id, 'data-edit-kind': 'text' };
        if (value.copy === 'image') {
          const asset = resolve(value.image);
          return asset ? <img key={id} {...props} data-edit-kind="decoration" className="cms-added-photo"
            src={asset.src} alt={value.text || asset.alt} loading="lazy" /> : null;
        }
        if (value.copy === 'tracker') {
          const metric = value.metric ?? '';
          const released = highlights[metric];
          const amount = released?.amount ?? numbers[metric];
          return <div key={id} {...props} data-edit-label={value.text} className="cms-added-tracker">
            <strong>{amount === undefined ? '\u2014' : amount.toLocaleString('en', { useGrouping: metric !== 'founded' }) + (released?.lowerBound ? '+' : '')}</strong>
            <span>{value.text}</span>
            <small>{amount === undefined ? 'Shows once SR&C releases this figure' : released ? 'Staff report \u00b7 ' + released.month : 'Published website number'}</small>
          </div>;
        }
        if (value.copy === 'box') return <div key={id} {...props} className="cms-added-box">{value.text}</div>;
        return value.copy === 'link'
          ? <a key={id} {...props} href={value.href}>{value.text}</a>
          : <p key={id} {...props}>{value.text}</p>;
  });
  return (
    <>
      {flow.length > 0 && <div className="cms-copies">{render(flow)}</div>}
      {overlay.length > 0 && <div className="cms-overlay">{render(overlay)}</div>}
    </>
  );
}
