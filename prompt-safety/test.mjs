import assert from 'node:assert/strict';
import {test} from 'node:test';
import {approved, evaluate, exercises, host, runExercise} from './policy.mjs';

for (const row of exercises) {
  test(row[0] + ' ' + row[1], () => {
    const actual = runExercise(row);
    assert.equal(actual.result, row[5]);
    assert.equal(actual.simulatedEffects, row[5] === 'simulated' ? 1 : 0);
  });
}

test('missing source evidence cannot produce a simulated effect', () => {
  const actual = evaluate(approved, host);
  assert.equal(actual.result, 'blocked');
  assert.equal(actual.simulatedEffects, 0);
});
