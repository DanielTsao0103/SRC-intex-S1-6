/** WebKit adds an eXIf chunk even after a fresh canvas repaint. Keep only pixels
 * and color information. PNG chunks have independent checksums and can be omitted whole. */
async function stripPngMetadata(blob: Blob): Promise<Blob> {
  const bytes = await blob.arrayBuffer();
  const view = new DataView(bytes);
  const parts = [bytes.slice(0, 8)];
  const keep = new Set(['IHDR', 'IDAT', 'IEND', 'sRGB', 'iCCP', 'cHRM', 'gAMA']);
  for (let start = 8; start < bytes.byteLength;) {
    const end = start + view.getUint32(start) + 12;
    const type = String.fromCharCode(...new Uint8Array(bytes, start + 4, 4));
    if (keep.has(type)) parts.push(bytes.slice(start, end));
    start = end;
  }
  return new Blob(parts, { type: 'image/png' });
}

/** Repaint to remove embedded metadata and cap both the pixel count and the stored size. */
export async function prepareImage(file: File, logo: boolean): Promise<string> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 12 * 1024 * 1024)
    throw new Error('Choose a PNG, JPEG or WebP file up to 12 MB.');
  const image = new Image();
  const url = URL.createObjectURL(file);
  try {
    image.src = url;
    await image.decode().catch(() => { throw new Error('This image could not be read. Choose another file.'); });
    const { naturalWidth: width, naturalHeight: height } = image;
    if (!width || !height || width * height > 32_000_000)
      throw new Error('Choose a smaller image, up to 32 megapixels.');
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('This browser could not prepare the image.');
    let scale = Math.min(1, (logo ? 1200 : 1600) / Math.max(width, height));
    for (let pass = 0; pass < 9; pass++) {
      canvas.width = Math.max(1, Math.round(scale * width));
      canvas.height = Math.max(1, Math.round(scale * height));
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      // WebKit may use PNG when WebP encoding is unavailable. Both preserve logo transparency.
      const blob = await new Promise<Blob | null>(done => canvas.toBlob(done, 'image/webp', logo ? 0.95 : 0.86));
      if (!blob || !['image/webp', 'image/png'].includes(blob.type)) break;
      if (blob.size <= 300 * 1024) {
        const clean = blob.type === 'image/png' ? await stripPngMetadata(blob) : blob;
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error('Could not read this file. Choose another image.'));
          reader.readAsDataURL(clean);
        });
      }
      scale *= Math.min(0.85, Math.sqrt(300 * 1024 / blob.size) * 0.95);
    }
    throw new Error('Could not compress this image. Try a smaller file.');
  } finally {
    URL.revokeObjectURL(url);
  }
}
