import { createHash, randomUUID } from 'node:crypto';
import { crc32 } from 'node:zlib';
import { actorId } from './database.mjs';

const prefix = '@editor-image/';
const pngSignature = Buffer.from('89504e470d0a1a0a', 'hex');
const maxBytes = 300 * 1024;
const limits = { name: 100, alt: 240, credit: 200, place: 120 };
const fields = new Set([...Object.keys(limits), 'kind', 'approved', 'noPeople', 'data', 'permissionRef']);

// Accept bounded, single-frame canvas output. Check RIFF chunk sizes and both
// declared and encoded dimensions. Animated, EXIF and XMP chunks are unsupported.
function validWebP(bytes) {
  if (bytes.length < 26 || bytes.toString('latin1', 0, 4) !== 'RIFF' ||
      bytes.readUInt32LE(4) !== bytes.length - 8 || bytes.toString('latin1', 8, 12) !== 'WEBP') return false;
  let canvas;
  let alpha = false;
  let profile = false;
  for (let pos = 12; pos + 8 <= bytes.length;) {
    const type = bytes.toString('latin1', pos, pos + 4);
    const length = bytes.readUInt32LE(pos + 4);
    const start = pos + 8;
    pos = start + length + (length % 2);
    if (!length || pos > bytes.length || (length % 2 && bytes[pos - 1] !== 0)) return false;
    if (type === 'VP8X' && start === 20 && length === 10 && !(bytes[start] & ~0x30)) {
      canvas = [1 + bytes.readUIntLE(start + 4, 3), 1 + bytes.readUIntLE(start + 7, 3)];
    } else if (type === 'ICCP' && canvas && !profile && !alpha) {
      profile = true;
    } else if (type === 'ALPH' && canvas && !alpha) {
      alpha = true;
    } else {
      let width, height;
      if (type === 'VP8 ' && length > 10 && !(bytes[start] & 1) && bytes.readUIntBE(start + 3, 3) === 0x9d012a) {
        width = bytes.readUInt16LE(start + 6) & 0x3fff;
        height = bytes.readUInt16LE(start + 8) & 0x3fff;
      } else if (type === 'VP8L' && !alpha && length > 5 && bytes[start] === 0x2f) {
        const dimensions = bytes.readUInt32LE(start + 1);
        if (dimensions >>> 29) return false;
        width = 1 + (dimensions & 0x3fff);
        height = 1 + ((dimensions >>> 14) & 0x3fff);
      } else return false;
      return pos === bytes.length && width > 0 && height > 0 && width <= 4096 && height <= 4096 &&
        (!canvas || (width === canvas[0] && height === canvas[1]));
    }
  }
  return false;
}

// WebKit falls back to PNG when canvas cannot encode WebP. Permit only a
// single RGB/RGBA image and standard canvas color and resolution chunks.
function validPng(bytes) {
  if (!bytes.subarray(0, 8).equals(pngSignature)) return false;
  let hasData = false;
  for (let pos = 8; pos + 12 <= bytes.length;) {
    const length = bytes.readUInt32BE(pos);
    const type = bytes.toString('latin1', pos + 4, pos + 8);
    const start = pos + 8;
    const end = start + length;
    pos = end + 4;
    if (pos > bytes.length || crc32(bytes.subarray(start - 4, end)) !== bytes.readUInt32BE(end)) return false;
    if (start === 16) {
      if (type !== 'IHDR' || length !== 13) return false;
      const width = bytes.readUInt32BE(start);
      const height = bytes.readUInt32BE(start + 4);
      if (!width || !height || width > 4096 || height > 4096 || bytes[start + 8] !== 8 ||
          ![2, 6].includes(bytes[start + 9]) || bytes.readUIntBE(start + 10, 3) !== 0) return false;
    } else if (type === 'IDAT') {
      if (length) hasData = true;
    } else if (type === 'IEND') {
      return hasData && !length && pos === bytes.length;
    } else if (hasData || !['sRGB', 'iCCP', 'cHRM', 'gAMA', 'pHYs'].includes(type)) return false;
  }
  return false;
}

export async function storeImage(query, input, user, intake = false) {
  if (!input || Object.keys(input).some(key => !fields.has(key)) ||
      !['logo', 'photo'].includes(input.kind) ||
      (intake ? input.kind !== 'photo' || 'approved' in input || 'noPeople' in input
        : input.approved !== true || input.noPeople !== true) ||
      typeof input.data !== 'string') return null;
  const format = /^data:image\/(webp|png);base64,/.exec(input.data);
  if (!format) return null;
  const metadata = { id: 'upload-' + randomUUID().replaceAll('-', ''), kind: input.kind };
  for (const [field, limit] of Object.entries(limits)) {
    const text = input[field];
    if (typeof text !== 'string' || !text.trim() || text.length > limit || /[\u0000-\u001f\u007f]/.test(text)) return null;
    metadata[field] = text.trim();
  }
  metadata.context = input.kind === 'logo' ? 'Organization artwork' : 'Staff-supplied photograph';
  const encoded = input.data.slice(format[0].length);
  const bytes = Buffer.from(encoded, 'base64');
  if (bytes.length > maxBytes || bytes.toString('base64') !== encoded ||
      !(format[1] === 'png' ? validPng(bytes) : validWebP(bytes))) return null;
  // This private reference belongs only to this exact upload. Keep it out of public metadata.
  const { permissionRef = '' } = input;
  if (typeof permissionRef !== 'string' || permissionRef.length > 120 ||
      /[\u0000-\u001f\u007f]/.test(permissionRef) || (input.kind !== 'photo' && permissionRef)) return null;
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  const actor = await actorId(query, user);
  // The private namespace has no editor key, address or publication event. Keep
  // public metadata in the small title field so listings never load image bodies.
  await query(`WITH image AS (
    INSERT INTO content_page(slug, page_kind, created_at) VALUES ($1, 'page', now()) RETURNING content_page_id
  ) INSERT INTO content_revision(content_page_id, version_no, title, body, author_account_id, created_at)
    SELECT content_page_id, 1, $2, $3, $4, now() FROM image`,
  [prefix + metadata.id, JSON.stringify(metadata), JSON.stringify({ approved: !intake, noPeople: input.noPeople === true, encoded, sha256,
    permissionRef: permissionRef.trim() || null }), actor]);
  return metadata;
}

// Private revisions have no editor key, address or publication. Only the decision,
// expiry and file digest go into the small header used for public availability checks.
export function latestDecision(key) {
  return `(SELECT cr.title::jsonb FROM src_course.content_page cp
    JOIN src_course.content_revision cr USING(content_page_id)
    WHERE cp.slug='@photo-review/' || (${key}) AND cp.editor_key IS NULL
    ORDER BY cr.version_no DESC LIMIT 1)`;
}
export function cleared(header) {
  return `(${header}->>'decision'='approved' AND
    (nullif(${header}->>'expires','') IS NULL OR ${header}->>'expires' >= to_char(now() AT TIME ZONE 'UTC','YYYY-MM-DD')))`;
}

const activeImage = `FROM content_page asset JOIN content_revision file USING(content_page_id)
  WHERE asset.editor_key IS NULL AND asset.archived_at IS NULL AND file.version_no=1
    AND asset.slug ~ '^@editor-image/upload-[0-9a-f]{32}$'
    AND ((CASE WHEN asset.slug LIKE '@editor-image/%' THEN file.title::jsonb->>'kind' END)='logo' OR ${cleared(latestDecision("substr(asset.slug,15)"))})`;

export async function uploadMetadata(query, ids) {
  if (ids?.length === 0) return [];
  const filter = ids ? 'AND asset.slug = ANY($1::text[])' : '';
  const result = await query(`SELECT file.title ${activeImage} ${filter} ORDER BY asset.content_page_id DESC`,
    ids ? [ids.map(id => prefix + id)] : []);
  return result.rows.map(row => JSON.parse(row.title));
}

// The public route checks the same published snapshot as the page reader.
// Raw bytes stay private until an eligible page or site setting actually uses them.
export async function readImage(query, id, publicPages) {
  const visible = publicPages ? `AND EXISTS (
    SELECT FROM eligible e JOIN picture_refs r USING(id) WHERE e.visible AND r.shown AND r.image=$2)` : '';
  const result = await query(`${publicPages ?? ''} SELECT file.body ${activeImage} AND asset.slug=$1 ${visible}`,
    publicPages ? [prefix + id, id] : [prefix + id]);
  if (!result.rowCount) return null;
  const bytes = Buffer.from(JSON.parse(result.rows[0].body).encoded, 'base64');
  return { bytes, type: bytes.subarray(0, 8).equals(pngSignature) ? 'image/png' : 'image/webp' };
}
