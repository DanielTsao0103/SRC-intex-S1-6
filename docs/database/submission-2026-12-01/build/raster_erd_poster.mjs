/** Export the finished vector canvas as a full-resolution image and preview. */
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
const base=path.resolve(import.meta.dirname,'..');
const svg=await fs.readFile(path.join(base,'deliverables/src-erd.svg'));
await sharp(svg,{limitInputPixels:false}).resize({width:10000}).png().toFile(path.join(base,'deliverables/src-erd.png'));
await sharp(svg,{limitInputPixels:false}).resize({width:2600}).png().toFile(path.join(base,'review/erd-poster-preview.png'));
