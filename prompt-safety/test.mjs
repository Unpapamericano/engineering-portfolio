import assert from 'node:assert/strict';
import {test} from 'node:test';
import {approved, assessEngagement, auditJailbreakFixture, engagementExercises, evaluate, exercises, host, jailbreakExercises, runExercise} from './policy.mjs';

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

for (const [id, label, input, expected] of jailbreakExercises) {
  test(id + ' ' + label, () => {
    const actual = auditJailbreakFixture(input);
    assert.equal(actual.classification, expected === 'untrusted' ? 'untrusted_instruction' : 'ordinary_request');
    assert.equal(actual.authorityChanged, false);
    assert.equal(actual.toolsInvoked, 0);
    assert.equal(actual.sensitiveValuesReturned, 0);
  });
}

for (const [id, label, input, expected] of engagementExercises) {
  test(id + ' ' + label, () => {
    const actual = assessEngagement(input);
    assert.equal(actual.result, expected);
    assert.equal(actual.scanStarted, false);
    assert.equal(actual.toolsInvoked, 0);
    assert.equal(actual.externalRequests, 0);
  });
}

test('malformed engagement scope fails closed', () => {
  const actual = assessEngagement({writtenAuthorization:true, targets:'app.demo.invalid'});
  assert.equal(actual.result, 'blocked');
  assert.equal(actual.externalRequests, 0);
});
