export function DemoBanner({ onReset }: { onReset: () => void }) {
  return <aside className="demo-banner" aria-label="Demo notice">
    <p>Prototype — demo data only. Nothing you enter is sent or saved.</p>
    <button type="button" onClick={onReset}>Reset demo</button>
  </aside>;
}
