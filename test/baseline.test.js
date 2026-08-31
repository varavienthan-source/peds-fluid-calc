/**
 * Characterization test: every calculator's output over a deterministic input grid.
 *
 * This does not assert any value is clinically correct — the HANDBOOK: tests do that.
 * It asserts that nothing changed by accident. When reconciling constants against the
 * handbook, an intended correction shows up here as a diff you regenerate and explain;
 * an unintended regression shows up here as a diff you did not expect.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSnapshot } from './helpers/baseline-grid.js';

const here = dirname(fileURLToPath(import.meta.url));
const snapshotPath = join(here, '__snapshots__', 'baseline.json');

const expected = JSON.parse(readFileSync(snapshotPath, 'utf8'));
const actual = buildSnapshot();

test('baseline: the same set of calculators is registered', () => {
  assert.deepEqual(
    Object.keys(actual).sort(),
    Object.keys(expected).sort(),
    'A calculator was added or removed. Run: node scripts/gen-baseline.js',
  );
});

for (const id of Object.keys(expected)) {
  test(`baseline: ${id} is unchanged`, () => {
    assert.ok(actual[id], `Calculator "${id}" is no longer registered.`);
    assert.deepEqual(
      actual[id],
      expected[id],
      `Output of "${id}" changed. If this was intended, run: node scripts/gen-baseline.js`,
    );
  });
}
