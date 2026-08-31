/**
 * Regenerate the baseline snapshot.
 *
 *   node scripts/gen-baseline.js
 *
 * Run this ONLY when a behaviour change is intended. Review the resulting diff to
 * test/__snapshots__/baseline.json as carefully as the code change itself — every line
 * of it is a change to what a clinician sees.
 */
'use strict';

import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSnapshot } from '../test/helpers/baseline-grid.js';

const here = dirname(fileURLToPath(import.meta.url));
const target = join(here, '..', 'test', '__snapshots__', 'baseline.json');

mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, JSON.stringify(buildSnapshot(), null, 2) + '\n');

console.log(`Wrote ${target}`);
