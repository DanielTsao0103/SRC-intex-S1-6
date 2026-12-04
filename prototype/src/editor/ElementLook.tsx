import { brandPalette } from './editorMode';
import { MeasurementInput } from './MeasurementInput';
import { effectiveLayout, hexColor, shapeNames, type ElementLayout } from './elementLayout';
import { media, type Breakpoint, type ElementValue } from './model';

/** The three look controls people asked for by name: shape, edge-to-edge, and a color wash over a photo. */
export function ElementLook({ value, breakpoint, readOnly, photo, backdrop, change }: {
  value?: ElementValue; breakpoint: Breakpoint; readOnly: boolean; photo: boolean; backdrop?: boolean;
  change: (next: ElementValue) => void;
}) {
  const own = value?.layout?.[breakpoint] ?? {};
  const layout = effectiveLayout(value?.layout, breakpoint);
  const set = (patch: ElementLayout, from: 'own' | 'desktop' = 'own') => {
    const target = from === 'desktop' ? 'desktop' : breakpoint;
    change({ ...value, layout: { ...value?.layout, [target]: { ...(value?.layout?.[target] ?? {}), ...patch } } });
  };
  const clear = (...keys: (keyof ElementLayout)[]) => {
    const next = { ...own };
    keys.forEach(key => delete next[key]);
    change({ ...value, layout: { ...value?.layout, [breakpoint]: next } });
  };
  const desktop = value?.layout?.desktop ?? {};
  return (
    <fieldset className="element-look" disabled={readOnly}>
      <legend>Shape, fit and wash</legend>
      <div className="position-row" role="group" aria-label="Shape">
        <span>Shape</span>
        {shapeNames.map((name, index) => (
          <button type="button" key={name} aria-pressed={layout.shape === index && layout.radius === undefined}
            onClick={() => { const next = { ...own, shape: index }; delete next.radius; change({ ...value, layout: { ...value?.layout, [breakpoint]: next } }); }}>
            {name}
          </button>
        ))}
        <button type="button" disabled={own.shape === undefined && own.radius === undefined} onClick={() => clear('shape', 'radius')}>Original</button>
      </div>
      <div className="position-row" role="group" aria-label="Width on the page">
        <span>Fit</span>
        <button type="button" aria-pressed={layout.bleed !== 1} onClick={() => set({ bleed: 0 })}>In the page</button>
        <button type="button" aria-pressed={layout.bleed === 1} onClick={() => set({ bleed: 1 })}>Edge to edge</button>
      </div>
      {backdrop && (
        <label className="backdrop-photo">
          <span>Background photo</span>
          <select value={value?.image ?? ''} onChange={event => {
            const next = { ...value }; if (event.target.value) next.image = event.target.value; else delete next.image;
            change(next);
          }}>
            <option value="">None (use the color)</option>
            {media.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
      )}
      {photo && (
        <>
          <div className="paint-row">
            <div className="brand-palette" role="group" aria-label="Wash color">
              {brandPalette.map(item => (
                <button type="button" key={item.name} className="brand-swatch" title={'Wash: ' + item.name}
                  aria-label={'Wash: ' + item.name} aria-pressed={desktop.wash === item.value}
                  style={{ background: hexColor(item.value) }}
                  onClick={() => set({ wash: item.value, washOpacity: desktop.washOpacity ?? 0.4 }, 'desktop')} />
              ))}
            </div>
            <label>
              <span className="paint-sample" title="Any color">
                <input type="color" aria-label="Wash color" value={hexColor(desktop.wash ?? 0x0f2547)}
                  onChange={event => set({ wash: parseInt(event.target.value.slice(1), 16), washOpacity: desktop.washOpacity ?? 0.4 }, 'desktop')} />
              </span>
              Color wash
            </label>
          </div>
          <MeasurementInput label="Wash strength (0 to 1)" name="washOpacity" step={0.05}
            value={desktop.washOpacity} hint={0.4}
            commit={n => set({ washOpacity: n ?? 0.4, ...(desktop.wash === undefined ? { wash: 0x0f2547 } : {}) }, 'desktop')} />
          <button type="button" className="button-secondary" disabled={desktop.wash === undefined}
            onClick={() => { const next = { ...desktop }; delete next.wash; delete next.washOpacity; change({ ...value, layout: { ...value?.layout, desktop: next } }); }}>
            Remove wash
          </button>
        </>
      )}
    </fieldset>
  );
}
