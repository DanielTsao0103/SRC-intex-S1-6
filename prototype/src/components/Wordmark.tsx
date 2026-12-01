/** SVG text preserves the reference's edge-to-edge wordmark at every width. */
export function Wordmark({ className }: { className: string }) {
  return <svg className={className} viewBox="0 0 1152 488" aria-hidden="true" focusable="false">
    <text x="0" y="410" textLength="1152" lengthAdjust="spacingAndGlyphs">SR&amp;C</text>
  </svg>;
}
