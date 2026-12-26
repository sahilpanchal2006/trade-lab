import test from 'node:test';
import assert from 'node:assert/strict';
import { charges, netProfit, priceNeeded, safeQty } from '../services/charges.js';
import { realityCheck } from '../services/realityCheck.js';
import { rsi, sma } from '../services/indicators.js';

const near = (a, b, d = 0.01) => assert.ok(Math.abs(a - b) <= d, `${a} is not near ${b}`);

test('charges and net profit', () => {
  near(charges('intraday', 500, 510, 20), 27.44);
  near(netProfit('intraday', 500, 510, 20), 172.56);
  near(netProfit('intraday', 500, 495, 20), -127.0);
  near(netProfit('delivery', 500, 475, 6), -187.02);
});
test('price needed for 1000 profit', () => {
  near(priceNeeded('intraday', 500, 20, 1000), 551.43);
  near(priceNeeded('delivery', 500, 20, 1000), 553.59);
});
test('safe quantity keeps the loss under the limit', () => {
  assert.equal(safeQty('delivery', 500, 475, 200, 10000), 6);
});
test('10000 to 1000 gives red, amber and green', () => {
  const r = realityCheck({ money: 10000, profit: 1000 });
  assert.deepEqual([r.intraday.colour, r.stock.colour, r.longTerm.colour], ['red', 'amber', 'green']);
});
test('indicators', () => {
  assert.deepEqual(sma([1, 2, 3, 4], 2), [null, 1.5, 2.5, 3.5]);
  assert.equal(rsi(Array.from({ length: 20 }, (_, i) => i + 1)).at(-1), 100);
});
