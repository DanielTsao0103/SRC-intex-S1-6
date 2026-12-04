import type { SectionData } from './model';
import { useTickerSnapshot } from '../data/measurementTickers';
import { hostedEditor } from './hosted';
import { originalHistory, trackerSampleAmounts, type TrackerData, type ProgramFigures, type HighlightKey, type ProgramKey } from '../data/siteNumbers';
import { useContext } from 'react';
import { useMediaLibrary } from './ImageLibrary';
import { HighlightsContext } from '../data/SiteNumbersContext';
import { useSiteNumbers } from '../data/SiteNumbersContext';
import './copiedElements.css';

/** Copies and added items have their own editable text, link, picture and layout. Keep them
 * in flow so that a narrow viewport never stacks one on top of the original. */
export function CopiedElements({ section }: { section: SectionData }) {
  const hasTrackers = Object.values(section.elements ?? {}).some(value => value.copy === 'tracker');
  return hasTrackers ? <ConnectedCopies section={section} /> : <Copies section={section} />;
}

/** Request figures only for sections that contain trackers; refresh saved figures every 30 seconds. */
function ConnectedCopies({ section }: { section: SectionData }) {
  const tracker = useTickerSnapshot<TrackerData>('/public/tracker-data', 30_000, hostedEditor);
  const field = useTickerSnapshot<ProgramFigures>('/public/field/program-figures', 30_000, hostedEditor);
  const data = hostedEditor ? tracker.data : { samples: trackerSampleAmounts, history: originalHistory };
  return <Copies section={section} tracker={data} field={field.data} failed={tracker.failed || field.failed} />;
}

function Copies({ section, tracker, field, failed = false }: {
  section: SectionData; tracker?: TrackerData | null; field?: ProgramFigures | null; failed?: boolean;
}) {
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
            src={asset.src} alt={value.text || asset.alt} loading="eager" decoding="async" /> : null;
        }
        if (value.copy === 'tracker') {
          const metric = value.metric ?? '';
          const released = highlights[metric];
          const historical = tracker?.history.find(row => row.metric === metric);
          const count = field?.[metric as ProgramKey];
          const liveAmount = count != null && Number.isFinite(Number(count)) ? Number(count) : undefined;
          const actual = released?.amount ?? liveAmount ?? historical?.amount ?? numbers[metric];
          // Zero is a released value. Samples fill only missing data and remain explicitly labeled.
          const sample = actual === undefined && tracker?.samples[metric as HighlightKey] !== undefined;
          const amount = actual ?? tracker?.samples[metric as HighlightKey];
          const lowerBound = released?.lowerBound ?? (liveAmount === undefined && historical?.lowerBound);
          const caption = sample ? 'Sample data - fictional demonstration'
            : released ? 'Staff report · ' + released.month
            : liveAmount !== undefined ? 'Published field reports'
            : historical ? historical.source + ' · ' + historical.month : 'Published website number';
          return <div key={id} {...props} data-edit-label={value.text} className="cms-added-tracker">
            <strong>{amount === undefined ? '\u2014' : amount.toLocaleString('en', { useGrouping: metric !== 'founded' }) + (lowerBound ? '+' : '')}</strong>
            <span>{value.text}</span>
            <small>{amount === undefined ? failed ? 'Figure could not refresh' : 'Loading tracker data…' : caption}</small>
            {failed && amount !== undefined && <small role="status">Could not refresh tracker data</small>}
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
