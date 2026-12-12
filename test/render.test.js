import test from 'node:test';
import assert from 'node:assert';
import { progress } from '../lib/codewars.js';
import card from '../api/card.js';
import badge from '../api/badge.js';

const rank = (r, name, color, score) => ({ rank: r, name, color, score });
export const sample = {
  username: 'kovdmm', honor: 1279, codeChallenges: { totalCompleted: 227 },
  ranks: {
    overall: rank(-4, '4 kyu', 'blue', 1631),
    languages: {
      javascript: rank(-4, '4 kyu', 'blue', 979), csharp: rank(-5, '5 kyu', 'yellow', 241),
      typescript: rank(-6, '6 kyu', 'yellow', 224), rust: rank(-6, '6 kyu', 'yellow', 212),
      ruby: rank(-7, '7 kyu', 'white', 37), c: rank(-7, '7 kyu', 'white', 31),
      python: rank(-8, '8 kyu', 'white', 10), haskell: rank(-8, '8 kyu', 'white', 10),
      php: rank(-8, '8 kyu', 'white', 9), cpp: rank(-8, '8 kyu', 'white', 6),
      java: rank(-8, '8 kyu', 'white', 6), dart: rank(-8, '8 kyu', 'white', 4),
    },
  },
};
const call = async (handler, query) => {
  let body;
  const res = { setHeader() {}, status() { return this; }, send(b) { body = b; } };
  await handler({ query }, res);
  return body;
};

test('progress stays within 0..1', () => {
  assert.strictEqual(progress({ rank: -8, score: 10 }), 0.5);
  assert.strictEqual(progress({ rank: 2, score: 1e6 }), 1);
});

test('handlers render data and errors', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({ ok: true, status: 200, json: async () => sample }));
  assert.match(await call(card, { user: 'kovdmm' }), /JavaScript/);
  assert.match(await call(badge, { user: 'kovdmm', lang: 'rust' }), /6 kyu · 212 XP/);
  assert.match(await call(badge, { user: 'kovdmm', lang: '__proto__' }), /Language not found/);
  assert.match(await call(card, {}), /Add \?user=NAME/);
});
