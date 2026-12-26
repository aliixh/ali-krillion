import assert from 'node:assert/strict';
import { test } from 'node:test';
import vm from 'node:vm';
import { moveDomainScript, OLD_HOST } from './move-domain';

const NEW = 'https://new.example';
const ID = '3f2b8c1e-1111-4222-8333-abcdefabcdef';

// A tiny pretend browser: opens a link and reports where it went and what it saved.
function open(link: string, saved: Record<string, string> = {}) {
  const url = new URL(link);
  const store = new Map(Object.entries(saved));
  let wentTo: string | null = null;
  let address = link;
  vm.runInNewContext(moveDomainScript(NEW)!, {
    location: { hostname: url.hostname, pathname: url.pathname, search: url.search, hash: url.hash, replace: (u: string) => { wentTo = u; } },
    history: { replaceState: (_s: unknown, _t: string, u: string) => { address = url.origin + u; } },
    localStorage: {
      get length() { return store.size; },
      key: (i: number) => [...store.keys()][i] ?? null,
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => { store.set(k, v); },
    },
  });
  return { wentTo: wentTo as string | null, address, saved: Object.fromEntries(store) };
}

test('stays off without a valid new address', () => {
  for (const bad of [undefined, '', ' ', 'example.com', 'http://new.example', 'javascript:alert(1)', `https://${OLD_HOST}`]) {
    assert.equal(moveDomainScript(bad), null);
  }
});

test('carries a player to the same page on the new address', () => {
  const before = { stanillion_player_id: ID, stanillion_nickname: '방탄 ♡ #1 & 100%', stanillion_lb_declined_bts_7: '1', stanillion_music: 'on', other_site: 'private' };
  const old = open(`https://${OLD_HOST}/bts/results?x=1`, before);
  assert.ok(old.wentTo!.startsWith(`${NEW}/bts/results?x=1#moved=`));
  assert.ok(!old.wentTo!.includes('private'));
  const now = open(old.wentTo!);
  const expected: Record<string, string> = { ...before };
  delete expected.other_site;
  assert.deepEqual(now.saved, expected);
  assert.equal(now.address, `${NEW}/bts/results?x=1`); // the ID is no longer in the link
  assert.equal(now.wentTo, null);
});

test('sends first-time visitors along with nothing to carry', () => {
  assert.equal(open(`https://${OLD_HOST}/`).wentTo, `${NEW}/`);
});

test('never replaces a player who already exists on the new address', () => {
  const other = '99999999-1111-4222-8333-abcdefabcdef';
  const link = open(`https://${OLD_HOST}/`, { stanillion_player_id: ID }).wentTo!;
  assert.deepEqual(open(link, { stanillion_player_id: other }).saved, { stanillion_player_id: other });
});

test('ignores broken or made-up data, and leaves other addresses alone', () => {
  assert.deepEqual(open(`${NEW}/#moved=%7Bbroken`).saved, {});
  assert.deepEqual(open(`${NEW}/#moved=${encodeURIComponent('{"stanillion_player_id":"hi","evil":"x"}')}`).saved, {});
  assert.equal(open('http://localhost:3000/').wentTo, null);
  assert.equal(open('https://ali-krillion-git-test.vercel.app/').wentTo, null);
});
