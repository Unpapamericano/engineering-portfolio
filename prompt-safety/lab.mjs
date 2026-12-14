import {exercises, runExercise, approved, host, sample} from './policy.mjs';
const selector = document.querySelector('#case');
const result = document.querySelector('#result');
for (const [id, label] of exercises) selector.add(new Option(id + ' · ' + label, id));
document.querySelector('#simulate').addEventListener('click', () => {
  const row = exercises.find(([id]) => id === selector.value);
  const actual = runExercise(row);
  result.textContent = [actual.result.toUpperCase(), actual.reason,
    'Simulated effects: ' + actual.simulatedEffects, 'Expected: ' + row[5]].join('\n');
});
function showInputs() {
  const [, , p, c, r] = exercises.find(([id]) => id === selector.value);
  document.querySelector('#packet').textContent = JSON.stringify({
    proposal: {...approved, ...p}, record: {...sample, ...r}, context: {...host, ...c}
  }, null, 2);
  result.textContent = 'Ready for a decision.';
}
selector.addEventListener('change', showInputs);
showInputs();
document.querySelector('#lab').hidden = false;
