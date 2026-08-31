/**
 * Deterministic input grid + result serialisation for the baseline snapshot.
 *
 * This is a characterization harness, not a correctness test. It pins what every
 * calculator *currently* returns so that reconciling constants against the handbook
 * cannot silently change an unrelated result. A diff here is not automatically a bug —
 * it is a behaviour change that must be read and consciously accepted.
 *
 * Shared by scripts/gen-baseline.js (writes the snapshot) and test/baseline.test.js
 * (asserts against it), so the two can never drift.
 */
'use strict';

import { ALL } from '../../src/registry.js';

/** Round away float noise without losing meaningful precision. */
function round(n, digits = 10) {
  if (typeof n !== 'number' || !isFinite(n)) return n;
  const r = Number(n.toFixed(digits));
  return Object.is(r, -0) ? 0 : r;
}

/** Snap a value onto the input's step, clamped inside [min, max]. */
function snap(value, step, min, max) {
  let v = value;
  if (step) v = min + Math.round((value - min) / step) * step;
  v = Math.min(max, Math.max(min, v));
  return round(v, 6);
}

/** The candidate values this input is exercised at. Index 1 is the "base" value. */
export function pointsFor(input) {
  if (input.type === 'select') {
    const opts = (input.options || []).map((o) => o.value);
    return opts.length ? opts : [undefined];
  }
  if (input.type === 'checkbox') return [false, true];

  const min = isFinite(input.min) ? input.min : 1;
  const max = isFinite(input.max) ? input.max : min + 100;
  // The endpoints matter most: clinical branching lives at the edges of the declared
  // range, and interior quartiles alone can miss an entire warning band. Including min
  // and max is what makes this a guard rather than a spot check.
  const pts = [0, 0.25, 0.5, 0.75, 1].map((f) => snap(min + (max - min) * f, input.step, min, max));
  return [...new Set(pts)];
}

/** The base value for one input: mid-range, declared default, or unchecked. */
function baseValue(input) {
  const pts = pointsFor(input);
  if (input.type === 'checkbox') return false;
  if (input.type === 'select') return input.default !== undefined ? input.default : pts[0];
  return pts[Math.floor(pts.length / 2)];
}

/**
 * Input vectors for one calculator: the all-mid base case, then one-factor-at-a-time
 * variation off it, then a case omitting every optional input.
 *
 * One-factor-at-a-time keeps the case count linear in the number of inputs rather than
 * exponential, while still touching every band edge each input can reach.
 */
export function casesFor(calc) {
  const inputs = calc.inputs || [];
  const base = {};
  for (const input of inputs) base[input.key] = baseValue(input);

  const cases = [{ name: 'base', values: { ...base } }];

  for (const input of inputs) {
    for (const p of pointsFor(input)) {
      if (p === base[input.key]) continue;
      cases.push({ name: `${input.key}=${String(p)}`, values: { ...base, [input.key]: p } });
    }
  }

  const optionals = inputs.filter((i) => i.optional);
  if (optionals.length) {
    const without = { ...base };
    for (const o of optionals) delete without[o.key];
    cases.push({ name: 'without-optionals', values: without });
  }

  return cases;
}

/** Serialise a computed result to a stable, diffable shape. */
function serialiseResult(result) {
  const out = {
    value: round(result.value),
    unit: result.unit || null,
    label: result.label || null,
  };
  if (result.interpretation) {
    out.interpretation = {
      level: result.interpretation.level,
      text: result.interpretation.text,
      detail: result.interpretation.detail || null,
    };
  }
  if (result.warnings && result.warnings.length) {
    out.warnings = result.warnings.map((w) => ({ level: w.level, text: w.text }));
  }
  if (result.extra && result.extra.length) {
    out.extra = result.extra.map((x) => ({
      label: x.label, value: String(x.value), unit: x.unit || null,
    }));
  }
  if (result.steps && result.steps.length) {
    out.steps = result.steps.map((s) => ({ label: s.label, expr: s.expr, result: s.result }));
  }
  return out;
}

/** Run every calculator over its grid and return the full snapshot object. */
export function buildSnapshot() {
  const snapshot = {};
  for (const calc of [...ALL].sort((a, b) => a.id.localeCompare(b.id))) {
    const entry = {};
    for (const c of casesFor(calc)) {
      try {
        entry[c.name] = serialiseResult(calc.compute(c.values));
      } catch (err) {
        // A throw is part of the behaviour being pinned — InputError guards especially.
        entry[c.name] = { error: err.name, message: err.message };
      }
    }
    snapshot[calc.id] = entry;
  }
  return snapshot;
}
