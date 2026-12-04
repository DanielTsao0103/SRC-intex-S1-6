import { createContext, useContext } from 'react';

/** Simple mode shows the everyday tools. Advanced adds measurements, motion and layers. */
export const EditorModeContext = createContext<{ advanced: boolean }>({ advanced: false });
export const useAdvanced = (): boolean => useContext(EditorModeContext).advanced;

/** The site's own colors, so editors can change things without typing codes. */
export const brandPalette = [
  { name: 'SR&C Blue', value: 0x0150b9 },
  { name: 'Sun Yellow', value: 0xf5c816 },
  { name: 'Deep Navy', value: 0x0f2547 },
  { name: 'White', value: 0xffffff },
  { name: 'Light blue', value: 0x59aeea },
  { name: 'Pale blue', value: 0xe4f0ff },
  { name: 'Section blue (matches the site bands)', value: 0xd3e3f7 },
  { name: 'Sand', value: 0xfbf0dd },
  { name: 'Black', value: 0x000000 },
] as const;
