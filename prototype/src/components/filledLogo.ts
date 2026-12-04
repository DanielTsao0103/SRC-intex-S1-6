import { useEffect, useState } from 'react';

// The uploaded SR&C logos have the letters cut out, so whatever sits behind the
// header or footer shows through the flower. This fills those enclosed
// cut-outs with white. Small gaps (such as the inside of a wordmark letter) and
// the transparent area outside the artwork are left alone.
const cache = new Map<string, Promise<string>>();
const MAX_WIDTH = 1200;
const MIN_HOLE = 0.0015; // share of the image a cut-out must cover to be filled

export function fillLogo(src: string): Promise<string> {
  const hit = cache.get(src);
  if (hit) return hit;
  const job = new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const scale = Math.min(1, MAX_WIDTH / img.naturalWidth);
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('no canvas');
        ctx.drawImage(img, 0, 0, w, h);
        const image = ctx.getImageData(0, 0, w, h);
        const px = image.data;
        const clear = (i: number) => px[i * 4 + 3] < 128;
        const seen = new Uint8Array(w * h);
        const walk = (start: number, mark: (i: number) => void) => {
          const stack = [start]; seen[start] = 1;
          while (stack.length) {
            const i = stack.pop() as number; mark(i);
            const x = i % w, y = (i - x) / w;
            if (x > 0 && !seen[i - 1] && clear(i - 1)) { seen[i - 1] = 1; stack.push(i - 1); }
            if (x < w - 1 && !seen[i + 1] && clear(i + 1)) { seen[i + 1] = 1; stack.push(i + 1); }
            if (y > 0 && !seen[i - w] && clear(i - w)) { seen[i - w] = 1; stack.push(i - w); }
            if (y < h - 1 && !seen[i + w] && clear(i + w)) { seen[i + w] = 1; stack.push(i + w); }
          }
        };
        // Everything transparent that touches the edge is the outside.
        for (let x = 0; x < w; x++) for (const y of [0, h - 1]) { const i = y * w + x; if (!seen[i] && clear(i)) walk(i, () => {}); }
        for (let y = 0; y < h; y++) for (const x of [0, w - 1]) { const i = y * w + x; if (!seen[i] && clear(i)) walk(i, () => {}); }
        // What is left transparent is enclosed. Fill the big pieces.
        for (let i = 0; i < w * h; i++) {
          if (seen[i] || !clear(i)) continue;
          const cells: number[] = [];
          walk(i, cell => cells.push(cell));
          if (cells.length < w * h * MIN_HOLE) continue;
          for (const cell of cells) { px[cell * 4] = 255; px[cell * 4 + 1] = 255; px[cell * 4 + 2] = 255; px[cell * 4 + 3] = 255; }
        }
        ctx.putImageData(image, 0, 0);
        canvas.toBlob(blob => blob ? resolve(URL.createObjectURL(blob)) : reject(new Error('no blob')), 'image/png');
      } catch (error) { reject(error); }
    };
    img.onerror = () => reject(new Error('logo did not load'));
    img.src = src;
  });
  cache.set(src, job);
  job.catch(() => cache.delete(src));
  return job;
}

/** Returns the logo with white inside the flower, or the original while it loads or if it cannot be read. */
export function useFilledLogo(src?: string): string | undefined {
  const [filled, setFilled] = useState<{ from: string; url: string }>();
  useEffect(() => {
    if (!src) return;
    let live = true;
    fillLogo(src).then(url => { if (live) setFilled({ from: src, url }); }).catch(() => {});
    return () => { live = false; };
  }, [src]);
  return filled && filled.from === src ? filled.url : src;
}
