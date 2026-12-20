// Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchAnswer } from './matching';
import type { Answer } from './types';

const a = (text: string, tier: number, aliases: string[] = []) =>
  ({ id: text, text, tier, aliases }) as unknown as Answer;

const answers = [
  a('Dynamite', 1), a('V', 2), a('Jin', 2), a('Jun', 3),
  a('Standing Next to You - USHER Remix', 4, ['standing next to you usher', 'standing next to you remix']),
  a('Seven (feat. Latto)', 1),
  a('Boy With Luv', 1, ['boy with luv feat halsey']),
  a('BTS Cypher 4', 2, ['cypher 4', 'cypher4', 'cypher part 4']),
  a('BTS Cypher Pt.1', 4, ['cypher 1', 'cypher1']),
];
const m = (typed: string) => matchAnswer(typed, answers).matched;

test('typos', () => assert.equal(m('dynamit'), 'Dynamite'));
test('short names need an exact match', () => {
  assert.equal(m('V'), 'V');
  assert.equal(m('Jin'), 'Jin');
  assert.equal(m('Jun'), 'Jun');
});
test('" - X Remix" ending is optional', () => assert.equal(m('standing next to you'), 'Standing Next to You - USHER Remix'));
test('typed featuring tail is ignored (even misspelled)', () => {
  assert.equal(m('standing next to you feauturing usher'), 'Standing Next to You - USHER Remix');
  assert.equal(m('Standing Next to You ft. Usher'), 'Standing Next to You - USHER Remix');
  assert.equal(m('seven feat latto'), 'Seven (feat. Latto)');
  assert.equal(m('seven featuring latto'), 'Seven (feat. Latto)');
});
test('titles with "with" still match', () => assert.equal(m('boy with luv'), 'Boy With Luv'));
test('unrelated text does not match', () => assert.equal(m('butter'), null));
test('cypher shortcuts', () => {
  assert.equal(m('cypher 4'), 'BTS Cypher 4');
  assert.equal(m('Cypher #4'), 'BTS Cypher 4');
  assert.equal(m('cypher4'), 'BTS Cypher 4');
  assert.equal(m('cyper 4'), 'BTS Cypher 4');
  assert.equal(m('cypher #1'), 'BTS Cypher Pt.1');
});
