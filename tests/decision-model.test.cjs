const { test } = require('node:test');
const assert = require('node:assert/strict');
const { calculate } = require('../assets/decision-model.js');
const base = { hour: 100, past: 2, future: .5, reward: 300, prob: 60, expense: 0 };
test('all formulas match hand-calculated example', () => {
  const r = calculate(base);
  assert.equal(r.ev, 180); assert.equal(r.cost, 50); assert.equal(r.net, 130);
  assert.equal(r.sunk, 200); assert.equal(r.breakEven, 50 / 300 * 100);
  assert.equal(r.maxTime, 1.8); assert.equal(r.roi, 260);
});
test('sunk time cannot change future result', () => assert.equal(calculate({ ...base, past: 999 }).net, 130));
test('zero denominators and infeasible time', () => {
  assert.equal(calculate({ ...base, hour: 0 }).roi, null);
  assert.equal(calculate({ ...base, hour: 0 }).maxTime, Infinity);
  assert.equal(calculate({ ...base, reward: 0 }).breakEven, null);
  assert.equal(calculate({ ...base, reward: 0, future: 0 }).breakEven, 0);
  assert.equal(calculate({ ...base, expense: 200 }).maxTime, null);
  assert.equal(calculate({ ...base, expense: 180 }).maxTime, 0);
});
test('probability extremes and costs above potential reward', () => {
  assert.equal(calculate({ ...base, prob: 0 }).net, -50);
  assert.equal(calculate({ ...base, prob: 100 }).net, 250);
  assert.ok(calculate({ ...base, expense: 400 }).breakEven > 100);
});
test('reject blanks, negative, nonfinite and unreasonable numbers', () => {
  for (const value of ['', ' ', null, undefined, -1, Infinity, NaN, 'abc', 1e99]) assert.equal(calculate({ ...base, hour: value }).valid, false);
  for (const [key, value] of [['prob',101],['future',100001],['past',100001],['reward',1e9+1],['expense',-1]]) assert.equal(calculate({...base,[key]:value}).valid,false);
});
test('maximum accepted inputs stay finite and decimal inputs work', () => {
  const r = calculate({hour:1e9,past:1e5,future:1e5,reward:1e9,prob:100,expense:1e9});
  for (const key of ['ev','cost','net','sunk','breakEven','roi']) assert.ok(Number.isFinite(r[key]));
  assert.equal(calculate({...base, future:'0.75', expense:'2.5'}).cost,77.5);
});
