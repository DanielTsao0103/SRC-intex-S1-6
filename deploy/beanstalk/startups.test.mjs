import assert from 'node:assert/strict';
import test from 'node:test';
import { validProfile } from './startups.mjs';
import { defaultStartups } from '../../prototype/src/data/startups.ts';

const [{ id, version, ...entry }] = defaultStartups;
test('all original slide entries pass the same validation as edits', () => {
  assert.equal(defaultStartups.length, 6);
  assert.equal(new Set(defaultStartups.map(item => item.id)).size, 6);
  for (const { id, version, ...profile } of defaultStartups) assert.ok(validProfile(profile));
});

test('reject malformed entries, unexpected properties and duplicate or excessive photo references', () => {
  for (const change of [{ name: '   ' }, { partner: 5 }, { status: 'bad\u0007bell' }, { description: 'x'.repeat(1501) },
    { stage: 'other' }, { id: 'unsafe' }, { extra: true }, { photos: ['a', 'a'] }, { photos: Array.from('abcdefghi') }])
    assert.equal(validProfile({ ...entry, ...change }), false);
});

test('zero is distinct from unknown and public counts require dated evidence', () => {
  assert.ok(validProfile({ ...entry, jobs: null }));
  assert.equal(validProfile({ ...entry, jobs: 0 }), false);
  assert.ok(validProfile({ ...entry, jobs: 0, asOf: '2025-01-01' }));
  assert.equal(validProfile({ ...entry, employees: 3, source: '', asOf: '2025-01-01' }), false);
});
