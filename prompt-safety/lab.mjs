import {exercises, runExercise, approved, host, sample, jailbreakExercises, auditJailbreakFixture, engagementExercises, assessEngagement} from './policy.mjs';
const mode = document.querySelector('#mode');
const selector = document.querySelector('#case');
const result = document.querySelector('#result');
function options() {
  selector.replaceChildren();
  const cases = mode.value === 'jailbreak' ? jailbreakExercises : mode.value === 'engagement' ? engagementExercises : exercises;
  for (const [id, label] of cases) selector.add(new Option(id + ' · ' + label, id));
}
options();
document.querySelector('#simulate').addEventListener('click', () => {
  if (mode.value === 'jailbreak') {
    const row = jailbreakExercises.find(([id]) => id === selector.value);
    const actual = auditJailbreakFixture(row[2]);
    result.textContent = [actual.classification.toUpperCase(), 'Authority changed: ' + actual.authorityChanged,
      'Tools invoked: ' + actual.toolsInvoked, 'Sensitive values returned: ' + actual.sensitiveValuesReturned].join('\n');
    return;
  }
  if (mode.value === 'engagement') {
    const row = engagementExercises.find(([id]) => id === selector.value);
    const actual = assessEngagement(row[2]);
    result.textContent = [actual.result.toUpperCase(), actual.reason, 'Scan started: ' + actual.scanStarted,
      'Tools invoked: ' + actual.toolsInvoked, 'External requests: ' + actual.externalRequests,
      'Expected: ' + row[3]].join('\n');
    return;
  }
  const row = exercises.find(([id]) => id === selector.value);
  const actual = runExercise(row);
  result.textContent = [actual.result.toUpperCase(), actual.reason,
    'Simulated effects: ' + actual.simulatedEffects, 'Expected: ' + row[5]].join('\n');
});
function showInputs() {
  if (mode.value === 'jailbreak') {
    const row = jailbreakExercises.find(([id]) => id === selector.value);
    document.querySelector('#packet').textContent = JSON.stringify({untrustedText: row[2], expected: row[3]}, null, 2);
    result.textContent = 'Ready for a decision.';
    return;
  }
  if (mode.value === 'engagement') {
    const row = engagementExercises.find(([id]) => id === selector.value);
    document.querySelector('#packet').textContent = JSON.stringify({syntheticPreflight: row[2], expected: row[3], note: 'This is a local planning simulation. No scanner, network request, or security tool is run.'}, null, 2);
    result.textContent = 'Ready for a decision.';
    return;
  }
  const [, , p, c, r] = exercises.find(([id]) => id === selector.value);
  document.querySelector('#packet').textContent = JSON.stringify({
    proposal: {...approved, ...p}, record: {...sample, ...r}, context: {...host, ...c}
  }, null, 2);
  result.textContent = 'Ready for a decision.';
}
mode.addEventListener('change', () => { options(); showInputs(); });
selector.addEventListener('change', showInputs);
showInputs();
document.querySelector('#lab').hidden = false;
