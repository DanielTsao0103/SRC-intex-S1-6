import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { brotliCompressSync, brotliDecompressSync, constants, gzipSync } from 'node:zlib';
import Negotiator from 'negotiator';

const available = ['br', 'gzip', 'identity'];

/** Build the variants once at startup. Each representation gets its own ETag. */
function registerBundle(app, routes, body, type, cache, packed) {
  const variants = {
    br: packed ?? brotliCompressSync(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } }),
    gzip: gzipSync(body),
    identity: body,
  };

  app.get(routes, (req, res) => {
    res.vary('Accept-Encoding');
    // Browsers often list gzip first. Prefer Brotli only when client weights tie.
    const encoding = new Negotiator(req).encoding(available, { preferred: available });
    if (!encoding) return res.status(406).end();
    if (encoding !== 'identity') res.set('Content-Encoding', encoding);
    return res.set('Cache-Control', cache).type(type).send(variants[encoding]);
  });
}

export function registerWebsiteEntry(app, html, packedFile = new URL('./website.br', import.meta.url)) {
  let packed;
  try {
    const bytes = readFileSync(packedFile);
    if (brotliDecompressSync(bytes, { maxOutputLength: html.length }).equals(html)) packed = bytes;
  } catch {
    // Local builds may omit this file. Damaged copies also use the fast startup fallback.
  }
  registerBundle(app, ['/', '/index.html'], html, 'html', 'no-cache', packed);
}

/** Serve the complete field app in one revalidated response. Retain the
 * hashed assets for older HTML during the transition from a split build. */
export function registerFieldAssets(app, directory) {
  // A string route also matches /field in Express. Let static middleware
  // redirect that path so relative icons, fonts and worker scope resolve.
  const field = readFileSync(join(directory, '..', 'index.html'));
  registerBundle(app, [/^\/field\/$/, '/field/index.html'], field, 'html', 'no-cache');
  for (const file of readdirSync(directory)) {
    const match = /^[\w-]+-[\w-]{8,}\.(css|js)$/.exec(file);
    if (!match) continue;
    registerBundle(app, '/field/assets/' + file, readFileSync(join(directory, file)), match[1],
      'public, max-age=31536000, immutable');
  }
}
