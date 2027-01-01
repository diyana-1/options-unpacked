import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateBullCall,
  evaluateBearPut,
  evaluateButterfly,
  evaluateStrategy,
  formatCurrency,
  calculateTotalXp,
} from './optionsMath';

test('Bull Call Spread matches exact piecewise reference table', () => {
  const expected: Array<[number, number, string]> = [
    [40, -2.3, 'loss'],
    [60, -2.3, 'loss'],
    [62.3, 0, 'breakeven'],
    [63.5, 1.2, 'profit'],
    [65, 2.7, 'profit'],
    [80, 2.7, 'profit'],
  ];

  for (const [price, profit, outcome] of expected) {
    const res = evaluateBullCall(price);
    assert.equal(res.profitPerShare, profit, `Bull Call profit at $${price}`);
    assert.equal(res.outcome, outcome, `Bull Call outcome at $${price}`);
    assert.equal(res.netCostPerShare, 2.3);
  }
});

test('Bear Put Spread matches exact piecewise reference table', () => {
  const expected: Array<[number, number, string]> = [
    [40, 3.25, 'profit'],
    [55, 3.25, 'profit'],
    [57, 1.25, 'profit'],
    [58.25, 0, 'breakeven'],
    [60, -1.75, 'loss'],
    [80, -1.75, 'loss'],
  ];

  for (const [price, profit, outcome] of expected) {
    const res = evaluateBearPut(price);
    assert.equal(res.profitPerShare, profit, `Bear Put profit at $${price}`);
    assert.equal(res.outcome, outcome, `Bear Put outcome at $${price}`);
    assert.equal(res.netCostPerShare, 1.75);
  }
});

test('Long Call Butterfly matches exact piecewise reference table', () => {
  const expected: Array<[number, number, string]> = [
    [40, -1.0, 'loss'],
    [55, -1.0, 'loss'],
    [56, 0, 'breakeven'],
    [58, 2.0, 'profit'],
    [60, 4.0, 'profit'],
    [62, 2.0, 'profit'],
    [64, 0, 'breakeven'],
    [65, -1.0, 'loss'],
    [80, -1.0, 'loss'],
  ];

  for (const [price, profit, outcome] of expected) {
    const res = evaluateButterfly(price);
    assert.equal(res.profitPerShare, profit, `Butterfly profit at $${price}`);
    assert.equal(res.outcome, outcome, `Butterfly outcome at $${price}`);
    assert.equal(res.netCostPerShare, 1.0);
  }
});

test('Butterfly legs sum properly at $60 and $80', () => {
  const at60 = evaluateButterfly(60);
  assert.equal(at60.legs[0].payoffPerShare, 5);
  assert.equal(at60.legs[1].payoffPerShare, 0);
  assert.equal(at60.legs[2].payoffPerShare, 0);
  assert.equal(at60.totalPayoffPerShare, 5);
  assert.equal(at60.profitPerShare, 4);

  const at80 = evaluateButterfly(80);
  assert.equal(at80.legs[0].payoffPerShare, 25);
  assert.equal(at80.legs[1].payoffPerShare, -40);
  assert.equal(at80.legs[2].payoffPerShare, 15);
  assert.equal(at80.totalPayoffPerShare, 0);
  assert.equal(at80.profitPerShare, -1);
});

test('evaluateStrategy dispatches to all three strategies', () => {
  assert.equal(evaluateStrategy('bull-call', 65).profitPerShare, 2.7);
  assert.equal(evaluateStrategy('bear-put', 55).profitPerShare, 3.25);
  assert.equal(evaluateStrategy('butterfly', 60).profitPerShare, 4.0);
});

test('Currency formatting scales per share and per contract accurately', () => {
  assert.equal(formatCurrency(2.7, 'share', true), '+$2.70');
  assert.equal(formatCurrency(2.7, 'contract', true), '+$270');
  assert.equal(formatCurrency(-2.3, 'share', true), '−$2.30');
  assert.equal(formatCurrency(-2.3, 'contract', true), '−$230');
  assert.equal(formatCurrency(0, 'share', true), '$0.00');
  assert.equal(formatCurrency(0, 'contract', true), '$0');
  assert.equal(formatCurrency(1.75, 'contract', false), '$175');
});

test('Total XP caps at 500 across 4 lessons and 6 quest rounds', () => {
  assert.equal(calculateTotalXp([], 0), 0);
  assert.equal(calculateTotalXp([1, 2], 50), 150);
  assert.equal(calculateTotalXp([1, 2, 3, 4], 300), 500);
  assert.equal(calculateTotalXp([1, 2, 3, 4, 5], 350), 500);
});
