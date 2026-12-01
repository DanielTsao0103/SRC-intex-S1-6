// Independent geometry regressions. No browser layout is inferred from jsdom.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
const { build } = require('esbuild');
const { JSDOM } = require('jsdom');
const temporary = mkdtempSync(join(tmpdir(), 'src-alignment-qa-'));
const file = join(temporary, 'alignment.mjs');
await build({ entryPoints: [resolve('prototype/src/editor/alignment.ts')], outfile: file, bundle: true, platform: 'node', format: 'esm', logLevel: 'silent' });
const api = await import(pathToFileURL(file).href);
const box = (left, top, width = 20, height = 20) => ({ left, top, width, height });
const options = { ...api.defaultCanvasOptions };
const right = r => r.left + r.width;
const bottom = r => r.top + r.height;
const near = (actual, expected, message) => assert.ok(Math.abs(actual - expected) < 0.00001, message || `${actual} != ${expected}`);
const failures = [];
function check(name, run) { try { run(); console.log(`PASS ${name}`); } catch (error) { failures.push(`${name}: ${error.message}`); console.error(`FAIL ${name}: ${error.message}`); } }
try {
  check('invalid or zero-area geometry never generates snap corrections or measurements', () => {
    for (const invalid of [box(NaN, 0), box(0, Infinity), box(0, 0, 0), box(0, 0, 20, -1)]) {
      assert.equal(api.usableBox(invalid), false);
      assert.deepEqual(api.snapBox(invalid, [box(0, 0)], options), { dx: 0, dy: 0, guides: [] });
      assert.deepEqual(api.measureGaps(invalid, [box(0, 0)]), []);
      assert.equal(api.distributeBoxes([box(0, 0), invalid], 'x'), null);
    }
  });
  check('snapping includes the exact tolerance boundary and rejects targets outside it', () => {
    const target = box(100, 200, 100, 100);
    assert.equal(api.snapBox(box(94, 20, 40), [target], options).dx, 6);
    assert.equal(api.snapBox(box(93.9, 20, 40), [target], options).dx, 0);
    assert.equal(api.snapBox(box(94, 20, 40), [target], { ...options, snap: false }).guides.length, 0);
  });
  check('nearest marks win and equal-distance ties follow stable target order', () => {
    const selected = box(104, 20, 10, 10);
    const a = box(100, 300, 100, 100), b = box(106, 500, 100, 100);
    assert.equal(api.snapBox(selected, [a, b], options).dx, 2);
    const equal = box(102, 500, 100, 100);
    assert.equal(api.snapBox(selected, [equal, b], options).dx, -2);
    assert.equal(api.snapBox(selected, [b, equal], options).dx, 2);
  });
  check('resize snapping uses the moving corner rather than another edge or center', () => {
    const selected = box(83, 41, 20, 20), target = box(100, 60, 100, 100);
    const southeast = api.snapBox(selected, [target], options, 'se');
    assert.equal(southeast.dx, -3); assert.equal(southeast.dy, -1);
    const northwest = api.snapBox(selected, [target], options, 'nw');
    assert.equal(northwest.dx, 0); assert.equal(northwest.dy, 0);
  });
  check('grid fallback respects snap toggle, spacing validity and nearby peer priority', () => {
    const selected = box(13, 17, 10, 10), grid = { ...options, grid: true, gridSize: 8 };
    const snapped = api.snapBox(selected, [], grid);
    assert.equal(snapped.dx, 3); assert.equal(snapped.dy, -1);
    assert.ok(snapped.guides.every(guide => guide.label === 'Grid'));
    assert.equal(api.snapBox(selected, [box(14, 100, 100, 100)], grid).dx, 1);
    assert.deepEqual(api.snapBox(selected, [], { ...grid, snap: false }), { dx: 0, dy: 0, guides: [] });
    for (const gridSize of [0, -1, Infinity, NaN]) assert.deepEqual(api.snapBox(selected, [], { ...grid, gridSize }), { dx: 0, dy: 0, guides: [] });
  });
  check('spacing selects the nearest actual empty gap on each side', () => {
    const selected = box(50, 50);
    const gaps = api.measureGaps(selected, [box(0, 50), box(35, 50, 10), box(90, 50), box(50, 0), box(50, 90)], box(0, 0, 200, 200));
    assert.equal(gaps.length, 4);
    const horizontal = gaps.filter(gap => gap.axis === 'x');
    assert.deepEqual(horizontal.map(gap => gap.distance).sort((a, b) => a - b), [5, 20]);
    for (const gap of gaps) { assert.ok(gap.distance >= 0); near(gap.to - gap.from, gap.distance); }
  });
  check('overlap, zero gaps and diagonal elements are not mislabeled as empty spacing', () => {
    const selected = box(50, 50);
    assert.deepEqual(api.measureGaps(selected, [box(55, 55), box(70, 50), box(90, 90)]), []);
    assert.deepEqual(api.measureGaps(selected, [box(NaN, 0)]), []);
    assert.equal(api.measureGaps(selected, [], box(0, 0, 100, 100)).length, 4);
  });
  check('CSS pixel/unit conversion explicitly distinguishes CSS lengths from physical screen distance', () => {
    assert.equal(api.formatMeasure(96), '96 px');
    assert.equal(api.formatMeasure(96, 'mm'), '25.4 CSS mm');
    assert.equal(api.formatMeasure(96, 'cm'), '2.54 CSS cm');
    assert.equal(api.formatMeasure(1.234, 'px'), '1.2 px');
  });
  check('all six alignment actions place the correct visual edge or center', () => {
    const selected = box(40, 50, 80, 30), reference = box(10, 20, 200, 100);
    const expected = { left: [-30, 0], center: [30, 0], right: [90, 0], top: [0, -30], middle: [0, 5], bottom: [0, 40] };
    for (const [action, [x, y]] of Object.entries(expected)) assert.deepEqual(api.alignmentDelta(selected, reference, action), { x, y });
    assert.deepEqual(api.alignmentDelta(box(0, 0, 0), reference, 'left'), { x: 0, y: 0 });
  });
  check('automatic distribution preserves outer bounds and maps offsets to original order', () => {
    const items = [box(100, 20, 30), box(0, 10, 20), box(40, 30, 10)];
    const result = api.distributeBoxes(items, 'x');
    assert.ok(result); assert.equal(result.gap, 35); assert.deepEqual(result.offsets, [0, 0, 15]);
    const moved = items.map((item, i) => ({ ...item, left: item.left + result.offsets[i] })).sort((a, b) => a.left - b.left);
    near(moved[1].left - right(moved[0]), 35); near(moved[2].left - right(moved[1]), 35);
    assert.equal(moved[0].left, 0); assert.equal(right(moved[2]), 130);
  });
  check('explicit spacing keeps the first item fixed and can move the last item', () => {
    const items = [box(0, 0), box(50, 60), box(100, 100)];
    const horizontal = api.distributeBoxes(items, 'x', 12);
    assert.deepEqual(horizontal.offsets, [0, -18, -36]); assert.equal(horizontal.gap, 12);
    const vertical = api.distributeBoxes(items, 'y', 8);
    assert.deepEqual(vertical.offsets, [0, -32, -44]);
    assert.equal(api.distributeBoxes(items, 'x', -1), null);
    assert.equal(api.distributeBoxes(items, 'x', Infinity), null);
    assert.equal(api.distributeBoxes([box(0, 0)], 'x'), null);
    assert.equal(api.distributeBoxes([box(0, 0, 50), box(10, 0, 50)], 'x'), null);
  });
  check('distribution and snapping preserve inputs and remain consistent across varied sizes', () => {
    for (let seed = 1; seed <= 120; seed++) {
      const items = [box(10 + seed % 7, seed, 10 + seed % 13, 15), box(70 + seed % 11, seed + 50, 12 + seed % 9, 25), box(140 + seed % 17, seed + 110, 8 + seed % 11, 20)];
      const before = structuredClone(items);
      const result = api.distributeBoxes(items, 'x'); assert.ok(result);
      const moved = items.map((item, i) => ({ ...item, left: item.left + result.offsets[i] }));
      near(moved[1].left - right(moved[0]), result.gap); near(moved[2].left - right(moved[1]), result.gap);
      near(moved[0].left, items[0].left); near(right(moved[2]), right(items[2]));
      const snapped = api.snapBox(items[0], items.slice(1), options);
      assert.ok(Math.abs(snapped.dx) <= 6 && Math.abs(snapped.dy) <= 6);
      for (const guide of snapped.guides) {
        const r = items[0]; const marks = guide.axis === 'x' ? [r.left, r.left + r.width / 2, right(r)].map(value => value + snapped.dx) : [r.top, r.top + r.height / 2, bottom(r)].map(value => value + snapped.dy);
        assert.ok(marks.some(value => Math.abs(value - guide.at) < 0.00001));
        assert.ok(guide.to >= guide.from);
      }
      assert.deepEqual(items, before);
    }
  });
  check('content bounds remove padding/borders and peer collection excludes ancestors, descendants and hidden/empty nodes', () => {
    const dom = new JSDOM('<div id="section"><div id="container" style="padding:10px 20px;border:2px solid"><h1><span id="selected" data-edit-id="title">Title<strong id="child" data-edit-id="nested">Nested</strong></span></h1><p id="peer" data-edit-id="body">Body</p><p id="hidden" style="visibility:hidden" data-edit-id="hidden">Hidden</p><p id="empty" data-edit-id="empty">Empty</p></div></div>');
    const d = dom.window.document;
    for (const node of d.querySelectorAll('*')) node.getBoundingClientRect = () => box(0, 0, 100, 40);
    d.getElementById('section').getBoundingClientRect = () => box(0, 0, 600, 400);
    d.getElementById('container').getBoundingClientRect = () => box(10, 20, 400, 200);
    d.getElementById('empty').getBoundingClientRect = () => box(0, 0, 0, 0);
    const selected = d.getElementById('selected'), section = d.getElementById('section');
    assert.deepEqual(api.contentBox(selected, section), { left: 32, top: 32, width: 356, height: 176 });
    assert.deepEqual(api.peerElements(selected, section).map(node => node.id), ['peer']);
    dom.window.close();
  });
} finally { rmSync(temporary, { recursive: true, force: true }); }
console.log('LIMIT: deterministic CSS-pixel geometry and DOM helper contracts; actual browser rendering, iframe scaling, rotated elements, pointer capture, device interaction and guide legibility require browser checks.');
assert.equal(failures.length, 0, failures.join('\n'));
