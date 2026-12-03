/**
 * Rebuild the optional silent overview with Playwright Chromium and ffmpeg.
 * Run from prototype with node scripts/render-mission.mjs. No network assets.
 */
import { readFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = new URL('../public/', import.meta.url);
const data = async (name, mime) => 'data:' + mime + ';base64,' + (await readFile(new URL(name, root))).toString('base64');
const assets = await Promise.all([
  data('images/island-coast.webp', 'image/webp'), data('images/palm-island.webp', 'image/webp'),
  data('brand/shell-white.png', 'image/png'), data('fonts/figtree-semibold.woff2', 'font/woff2'),
]);
const fps = 24;
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.evaluate(async ([coast, palm, logo, font]) => {
    const face = new FontFace('Figtree', 'url(' + font + ')');
    document.fonts.add(await face.load());
    const pictures = await Promise.all([coast, palm, logo].map(async src => {
      const image = new Image();
      image.src = src;
      await image.decode();
      return image;
    }));
    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');
    const scenes = [
      [0, 'SOLOMON RISE AND CARE', 'Uplifting families in', 'the Solomon Islands.'],
      [0, 'EDUCATION', 'Helping children', 'stay in school.'],
      [1, 'BASIC HUMAN NEEDS', 'Clean water and', 'safer homes.'],
      [1, 'JOB CREATION', 'Creating opportunities', 'for local work.'],
    ];
    function draw([index, label, line1, line2], progress) {
      const image = pictures[index];
      const scale = Math.max(1280 / image.width, 720 / image.height);
      const w = image.width * scale, h = image.height * scale;
      ctx.drawImage(image, (1280 - w) / 2, (720 - h) / 2, w, h);
      const shade = ctx.createLinearGradient(0, 0, 480, 720);
      shade.addColorStop(0, '#071f3d50');
      shade.addColorStop(1, '#031b36ec');
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, 1280, 720);
      ctx.drawImage(pictures[2], 76, 66, 86, 68);
      ctx.save();
      ctx.translate(0, 28 * (1 - progress) ** 3);
      ctx.globalAlpha *= progress;
      ctx.fillStyle = '#d6eeff';
      ctx.font = '24px Figtree';
      ctx.letterSpacing = '3px';
      ctx.fillText(label, 80, 342);
      ctx.font = '91px Figtree';
      ctx.fillStyle = 'white';
      ctx.letterSpacing = '-3px';
      ctx.fillText(line1, 76, 456);
      ctx.fillText(line2, 76, 552);
      ctx.restore();
      ctx.font = '19px Figtree';
      ctx.fillStyle = 'white';
      ctx.fillText(index ? 'Marovo Lagoon   /   Xplore Dive   /   CC BY 2.0' : 'Uepi   /   Yvonne Green, DFAT   /   CC BY 2.0', 80, 656);
    }
    window.renderFrame = time => {
      const section = Math.min(3, Math.floor(time / 4.5));
      const local = time - section * 4.5;
      const progress = Math.min(1, local / 0.45);
      if (section && progress < 1) draw(scenes[section - 1], 1);
      ctx.globalAlpha = section ? progress : 1;
      draw(scenes[section], progress);
      ctx.globalAlpha = 1;
      return canvas.toDataURL('image/jpeg', 0.94).split(',')[1];
    };
  }, assets);
  const encode = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps),
    '-vcodec', 'mjpeg', '-i', '-', '-an', '-c:v', 'libx264', '-crf', '23', '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart', fileURLToPath(new URL('media/mission-overview.mp4', root))],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = once(encode, 'close');
  for (let frame = 0; frame < 18 * fps; frame++) {
    const bytes = await page.evaluate(t => window.renderFrame(t), frame / fps);
    if (!encode.stdin.write(Buffer.from(bytes, 'base64'))) await once(encode.stdin, 'drain');
  }
  encode.stdin.end();
  if ((await done)[0] !== 0) throw Error('Video encoding failed.');
} finally {
  await browser.close();
}
