import fs from 'node:fs/promises';
import sharp from 'sharp';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const svg=await fs.readFile(root+'/line-cleanup/deliverables/src-erd.svg');
await sharp(svg,{limitInputPixels:false}).resize({width:3000}).png().toFile(root+'/line-cleanup/review/routed-preview.png');
