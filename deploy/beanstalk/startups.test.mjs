import assert from 'node:assert/strict';
import test from 'node:test';
import { validStartups } from './startups.mjs';

const entry = (over = {}) => ({ id: 'cafe', section: 'pilot', name: 'Café', status: 'Planned', summary: 'A short summary.', ...over });

test('accepts a well formed list, with or without a partner', () => {
assert.equal(validStartups([entry()]), true);
assert.equal(validStartups([entry({ partner: 'World Vision' }), entry({ id: 'second', partner: '' })]), true);
});

test('rejects empty, oversized, duplicate and unknown shapes', () => {
assert.equal(validStartups([]), false);
assert.equal(validStartups('nope'), false);
assert.equal(validStartups(Array.from({ length: 13 }, (_, i) => entry({ id: `s${i}` }))), false);
assert.equal(validStartups([entry(), entry()]), false);
assert.equal(validStartups([entry({ extra: 'x' })]), false);
assert.equal(validStartups([entry({ section: 'other' })]), false);
});

test('rejects bad ids, blank text, long text and control characters', () => {
assert.equal(validStartups([entry({ id: 'Has Space' })]), false);
assert.equal(validStartups([entry({ name: '   ' })]), false);
assert.equal(validStartups([entry({ summary: 'x'.repeat(601) })]), false);
assert.equal(validStartups([entry({ status: 'bad\u0007bell' })]), false);
assert.equal(validStartups([entry({ partner: 5 })]), false);
});
