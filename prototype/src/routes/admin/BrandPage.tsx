import { Panel, Title } from './shared';
import './brand.css';

const base = `${import.meta.env.BASE_URL}brand/package/`;
const logos = [
  { id: 'full-color', name: 'Full logo, color', png: 'full-color-1000', dark: false },
  { id: 'full-black', name: 'Full logo, one-color black', png: 'full-black-1000', dark: false },
  { id: 'full-white', name: 'Full logo, one-color white', png: 'full-white-1000', dark: true },
  { id: 'icon-color-solid', name: 'Icon, solid color', png: 'icon-color-solid-512', dark: false },
  { id: 'icon-black-solid', name: 'Icon, solid black', png: 'icon-black-solid-512', dark: false },
  { id: 'icon-white-solid', name: 'Icon, solid white', png: 'icon-white-solid-512', dark: true },
  { id: 'icon-color-outline', name: 'Icon, outline color', png: 'icon-color-outline-512', dark: false },
  { id: 'icon-black-outline', name: 'Icon, outline black', png: 'icon-black-outline-512', dark: false },
  { id: 'icon-white-outline', name: 'Icon, outline white', png: 'icon-white-outline-512', dark: true },
] as const;
const colors = [
  ['SR&C Blue', '#0150B9', 'Primary. Logo, buttons and links.'],
  ['Sun Yellow', '#F5C816', 'Accent fills. Not for text on white.'],
  ['Deep Navy', '#0F2547', 'Headings, footer and text on light backgrounds.'],
  ['White', '#FFFFFF', 'Backgrounds and text on blue or navy.'],
] as const;
const contrast = [
  ['Blue on white', '7.4 : 1', 'Passes AA and AAA'],
  ['White on blue', '7.4 : 1', 'Passes AA and AAA'],
  ['Navy on white', '15.3 : 1', 'Passes AA and AAA'],
  ['Navy on yellow', '9.6 : 1', 'Passes AA and AAA'],
  ['Yellow on navy', '9.6 : 1', 'Passes. Use for accents on dark.'],
  ['Yellow on white', '1.6 : 1', 'Fails for text. Decorative use only.'],
] as const;
const favicons = ['favicon.ico', 'icon-16.png', 'icon-32.png', 'icon-48.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png'];

export function BrandPage() {
  return <>
    <a className="cta-link" href="#/admin/settings">Back to settings</a>
    <Title>Brand and logo</Title>
    <p>The current SR&amp;C logo package. Download files here and follow the usage notes so the logo stays consistent across the website, field app and printed materials.</p>
    <a className="button-secondary" href={`${base}SRC-brand-guide.pdf`} download>Download the brand guide (PDF)</a>

    <Panel title="Logo versions">
      <p>Each logo comes as an editable SVG, a transparent PNG and a print-ready PDF.</p>
      <ul className="brand-grid">
        {logos.map(logo => <li key={logo.id}>
          <div className={`brand-sample${logo.dark ? ' brand-dark' : ''}`}>
            <img src={`${base}png/${logo.png}.png`} alt={logo.name} loading="lazy" />
          </div>
          <strong>{logo.name}</strong>
          <span>
            <a href={`${base}svg/${logo.id}.svg`} download>SVG</a>
            <a href={`${base}png/${logo.png}.png`} download>PNG</a>
            <a href={`${base}pdf/${logo.id}.pdf`} download>PDF</a>
          </span>
        </li>)}
      </ul>
    </Panel>

    <Panel title="Where each version works best">
      <ul>
        <li><strong>Solid icon:</strong> favicon, app icon, stamps, stickers and small prints on low-cost printers. It stays readable down to 16 px.</li>
        <li><strong>Outline icon:</strong> large uses such as shirts, bags, caps, banners and signs. The thin lines blur below about 48 px, so keep it off favicons and small prints.</li>
        <li><strong>Full logo:</strong> website header and footer, letterhead, posters and reports.</li>
        <li><strong>One-color versions:</strong> photocopies, single-ink printing and engraving.</li>
        <li><strong>Do not</strong> stretch, recolor, rotate or add effects to the logo, and do not retype the name in the script lettering.</li>
      </ul>
    </Panel>

    <Panel title="Color palette">
      <ul className="brand-swatches">
        {colors.map(([name, hex, use]) => <li key={hex}>
          <span className="brand-chip" style={{ background: hex }} aria-hidden="true" />
          <strong>{name}</strong><code>{hex}</code><small>{use}</small>
        </li>)}
      </ul>
      <table className="brand-table">
        <caption>Contrast checks (WCAG AA needs 4.5 : 1 for body text, 3 : 1 for large text)</caption>
        <thead><tr><th scope="col">Pair</th><th scope="col">Ratio</th><th scope="col">Result</th></tr></thead>
        <tbody>{contrast.map(([pair, ratio, result]) => <tr key={pair}><th scope="row">{pair}</th><td>{ratio}</td><td>{result}</td></tr>)}</tbody>
      </table>
      <p className="editor-hint">Colors were estimated from the supplied logo files. Match them to the original artwork if SR&amp;C has exact values.</p>
    </Panel>

    <Panel title="Typography and photo style">
      <p><strong>Type:</strong> Figtree for headings and body text on the website (free, open source, Google Fonts). Body text is 16 px or larger with about 1.5 line spacing.</p>
      <p><strong>Photos:</strong> real SR&amp;C work in the Solomon Islands, in natural light and color, candid and respectful. Get written consent before using photos of identifiable people, with extra care for children. Add a caption with who, where and when, plus a credit. Use only photos SR&amp;C owns or has permission to use.</p>
    </Panel>

    <Panel title="Favicon and app icons">
      <p>Made from the solid color icon.</p>
      <ul className="brand-files">{favicons.map(file => <li key={file}><a href={`${base}favicon/${file}`} download>{file}</a></li>)}</ul>
    </Panel>

    <Panel title="Still to confirm">
      <ul>
        <li>The original editable design file from the logo designer is not in this package yet. Add it before final handoff.</li>
        <li>Confirm in writing that the hibiscus artwork and the script lettering are owned by or licensed to SR&amp;C, so SR&amp;C owns all rights.</li>
        <li>Confirm with Solomon Islander staff that the hibiscus and lettering feel right for the people SR&amp;C serves.</li>
      </ul>
    </Panel>
  </>;
}
