import assert from 'node:assert/strict';
import { test } from 'node:test';
import { forget, remember } from './server-cache';

test('remembers a value and shares one load between simultaneous requests', async () => {
  let loads = 0;
  const load = async () => { await new Promise(r => setTimeout(r, 5)); return ++loads; };
  assert.deepEqual(await Promise.all([remember('a', 1000, load), remember('a', 1000, load)]), [1, 1]);
  assert.equal(await remember('a', 1000, load), 1);
  forget('a');
  assert.equal(await remember('a', 1000, load), 2);
});

test('loads again when too old, or older than notBefore', async () => {
  let loads = 0;
  const load = async () => ++loads;
  await remember('b', 10, load);
  await new Promise(r => setTimeout(r, 20));
  assert.equal(await remember('b', 10, load), 2);
  assert.equal(await remember('b', 1000, load, Date.now() + 1000), 3);
});

test('does not remember failures or empty results', async () => {
  await assert.rejects(remember('c', 1000, async () => { throw new Error('down'); }));
  assert.equal(await remember('c', 1000, async () => null), null);
  assert.equal(await remember('c', 1000, async () => 'ok'), 'ok');
});

test('keeps at most 100 things', async () => {
  let loads = 0;
  await remember('first', 10_000, async () => ++loads);
  for (let i = 0; i < 100; i++) await remember(`fill${i}`, 10_000, async () => i);
  assert.equal(await remember('first', 10_000, async () => ++loads), 2);
});
