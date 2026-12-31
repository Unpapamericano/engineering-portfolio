import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';
import { test } from 'node:test';
import * as vega from 'vega';
import { runCsv, shotSequence, tallyShots } from '../projects/qubit-demo.mjs';

const spec = JSON.parse(readFileSync(new URL('./qubit-replay.vega.json', import.meta.url), 'utf8'));
const numeric = Object.fromEntries(['angle_degrees', 'seed', 'shot_count', 'shot_index', 'outcome'].map(key => [key, 'number']));
const parseCsv = csv => vega.read(csv, {type: 'csv', parse: numeric});
const sample = parseCsv(readFileSync(new URL('./qubit-sample.csv', import.meta.url), 'utf8'));

async function replay(t, rows) {
  const view = new vega.View(vega.parse(spec), {renderer: 'none'}).initialize();
  t.after(() => view.finalize());
  view.change('dataset', vega.changeset().insert(rows));
  await view.runAsync();
  return view;
}

const pick = angle => sample.filter(row => row.angle_degrees === angle);

test('export preserves the exact shot sequence and observed totals', () => {
  const outcomes = shotSequence(90, 256);
  const csv = runCsv({id: 'test-90', createdUtc: '2026-01-01T00:00:00.000Z', angle: 90, outcomes});
  const rows = parseCsv(csv);
  assert.deepEqual(rows.map(row => row.outcome), outcomes);
  assert.deepEqual(rows.map(row => row.shot_index), Array.from({length: 256}, (_, index) => index + 1));
  assert.deepEqual(tallyShots(rows.map(row => row.outcome)), tallyShots(outcomes));
  assert.throws(() => runCsv({id: '=bad', createdUtc: '2026-01-01T00:00:00.000Z', angle: 90, outcomes}));
});

test('replay animates real loaded rows, computes the cumulative proportion, and supports scrubbing', async t => {
  const rows = pick(90);
  const view = await replay(t, [...rows].reverse());
  assert.equal(view.signal('valid'), true);
  assert.equal(view.signal('shown'), 0);
  view.signal('running', true);
  await view.runAsync();
  for (let i = 0; i < 10 && view.signal('shown') === 0; i++) await wait(75);
  assert.ok(view.signal('shown') > 0);
  view.signal('running', false).signal('progress', 50);
  await view.runAsync();
  const firstHalf = rows.slice(0, 16).reduce((sum, row) => sum + row.outcome, 0);
  assert.equal(view.signal('shown'), 16);
  assert.equal(view.data('revealed').length, 16);
  assert.equal(view.signal('current').fraction, firstHalf / 16);
  assert.ok(Math.abs(view.signal('expected') - .5) < 1e-12);
  view.signal('progress', 100);
  await view.runAsync();
  assert.equal(view.signal('current').ones, rows.reduce((sum, row) => sum + row.outcome, 0));
  assert.match(view.signal('message'), /19 ones \/ 32 shots · 59\.4% observed · \+9\.4 pp vs expected/);
});

test('mixed simulations, missing and duplicate shots, and non-binary data are not displayed', async t => {
  const rows = pick(30);
  for (const bad of [sample, rows.slice(1), [...rows.slice(1), rows[1]], [{...rows[0], outcome: 2}, ...rows.slice(1)]]) {
    const view = await replay(t, bad);
    view.signal('progress', 100);
    await view.runAsync();
    assert.equal(view.signal('valid'), false);
    assert.equal(view.data('revealed').length, 0);
  }
});

test('changing the slicer resets replay and keeps data from the selected run only', async t => {
  const view = await replay(t, pick(30));
  view.signal('progress', 100);
  await view.runAsync();
  view.change('dataset', vega.changeset().remove(() => true).insert(pick(150)));
  await view.runAsync();
  assert.equal(view.signal('valid'), true);
  assert.equal(view.signal('progress'), 0);
  assert.equal(view.signal('running'), false);
  assert.equal(view.signal('run').angle_degrees, 150);
});
