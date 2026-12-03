import { brotliCompressSync, constants, gzipSync } from 'node:zlib';

/** Compress the immutable website bundle once per process, outside the request path. */
export function registerWebsiteEntry(app, html) {
  const variants = {
    br: brotliCompressSync(html, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } }),
    gzip: gzipSync(html),
    identity: html,
  };

  // Only the public/staff shell is static. Leave API data and the field PWA alone.
  app.get(['/', '/index.html'], (req, res) => {
    res.vary('Accept-Encoding');
    const encoding = req.acceptsEncodings('br', 'gzip', 'identity');
    if (!encoding) return res.status(406).end();
    if (encoding !== 'identity') res.set('Content-Encoding', encoding);
    // Browsers can reuse a matching ETag, but must check for a new release.
    return res.set('Cache-Control', 'no-cache').type('html').send(variants[encoding]);
  });
}
