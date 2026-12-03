/** Small outline glyphs share one grid. Their controls supply the accessible names. */
const paths = {
  desktop: 'M4 4h16q2 0 2 2v10H2V6q0-2 2-2ZM12 16v4m-5 0h10',
  tablet: 'M6 2.5h12a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2ZM11 18h2',
  mobile: 'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm3 17h2',
  select: 'M4 3l16 9-7 1.5L9 21Z',
  box: 'M8 4H5a1 1 0 0 0-1 1v3m6-4h4m2 0h3a1 1 0 0 1 1 1v3m0 3v2m0 3v3q0 1-1 1h-3m-2 0h-4m-2 0H5q-1 0-1-1v-3m0-3v-2',
  expand: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  collapse: 'M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5',
  fit: 'M5 4H3v16h2m14 0h2V4h-2M7 8h10v8H7Z',
  minus: 'M5 12h14',
  plus: 'M5 12h14m-7-7v14',
  preview: 'M6 4l14 8-14 8Z',
  edit: 'M4 16 16 4l4 4L8 20l-5 1Zm10-10 4 4',
  undo: 'm9 5-6 6 6 6M3 11h11q7 0 7 8',
  redo: 'm15 5 6 6-6 6m6-6H10q-7 0-7 8',
  history: 'M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v5l3 2',
  external: 'M14 4h6v6m0-6L10 14m0-9H5q-1 0-1 1v13q0 1 1 1h13q1 0 1-1v-5',
  back: 'M20 12H4m7-7-7 7 7 7',
  image:
    'M4 4h16q1 0 1 1v14q0 1-1 1H4q-1 0-1-1V5q0-1 1-1ZM3 17l5-5 4 4 4-5 5 6M9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  page: 'M5 3h10l4 4v14H5ZM14 3v6h5',
  layers: 'm3 7 9-4 9 4-9 4Zm0 5 9 4 9-4M3 17l9 4 9-4',
  frame: 'M7 3v18M17 3v18M3 7h18M3 17h18',
  text: 'M5 7V4h14v3m-7-3v16m-4 0h8',
  settings: 'M3 7h6m4 0h8M3 17h10m4 0h4M9 4v6h4V4Zm4 10v6h4v-6Z',
  menu: 'M3 5h18v14H3ZM3 10h18M9 10v9',
  hidden: 'M3 3l18 18M9 5a11 11 0 0 1 13 7l-3 4M6 6l-4 6q5 9 15 6m-8-8a3 3 0 0 0 5 4',
  arrow: 'm9 6 6 6-6 6',
  audio: 'M4 9h4l5-4v14l-5-4H4Zm12 0a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12',
  alert: 'M12 3 2 20h20ZM12 9v4m0 3v.2',
  inspect: 'M3 4h18v16H3ZM14 4v16m3-12h1m-1 4h1',
} as const;

export function EditorIcon({ name, size = 16 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
