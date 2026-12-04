/* Pure model: no storage, network, or DOM dependencies. */
(function (root) {
  'use strict';
  const limits = { hour: 1e9, past: 1e5, future: 1e5, reward: 1e9, prob: 100, expense: 1e9 };
  function calculate(raw) {
    const values = {}, errors = [];
    for (const [key, max] of Object.entries(limits)) {
      const input = raw[key];
      const value = Number(input);
      if (input == null || String(input).trim() === '' || !Number.isFinite(value) || value < 0 || value > max) errors.push(key);
      values[key] = value;
    }
    if (errors.length) return { valid: false, errors };
    const { hour, past, future, reward, prob, expense } = values;
    const ev = reward * prob / 100, cost = hour * future + expense, net = ev - cost;
    return { valid: true, values, ev, cost, net, sunk: hour * past,
      breakEven: reward > 0 ? cost / reward * 100 : cost === 0 ? 0 : null,
      maxTime: ev < expense ? null : hour === 0 ? Infinity : (ev - expense) / hour,
      roi: cost > 0 ? net / cost * 100 : null };
  }
  root.DecisionModel = { calculate, limits };
  if (typeof module !== 'undefined') module.exports = root.DecisionModel;
})(globalThis);
