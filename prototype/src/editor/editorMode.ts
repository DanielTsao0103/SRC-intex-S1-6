import { createContext, useContext } from 'react';

/** Simple mode shows the everyday tools. Advanced adds measurements, motion and layers. */
export const EditorModeContext = createContext<{ advanced: boolean }>({ advanced: false });
export const useAdvanced = (): boolean => useContext(EditorModeContext).advanced;

/** The site's own colors, so editors can change things without typing codes. */
export const brandPalette = [
  { name: 'Navy', value: 0x0a1c33 },
  { name: 'Blue', value: 0x0050b9 },
  { name: 'Light blue', value: 0x59aeea },
  { name: 'Pale blue', value: 0xe4f0ff },
  { name: 'Sand', value: 0xfbf0dd },
  { name: 'White', value: 0xffffff },
  { name: 'Black', value: 0x000000 },
] as const;
