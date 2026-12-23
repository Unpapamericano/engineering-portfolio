import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {exercises, approved, host, sample, runExercise, evaluate} from './policy.mjs';

const executable = process.argv[2];
if (!executable) throw Error('Supply the path to the compiled portfolio-policy binary.');
const invalid = [
  {...host, reviewerActive: undefined}, {...host, paused: undefined}, {...host, requester: ''}, {...host, reviewer: 3}
].map(context => ({proposal: approved, context, record: sample}));
invalid.push({proposal:approved, context:host, record:{...sample,onHand:-1}});
invalid.push({proposal: approved, context: host});
const fixtures = exercises.map(([, , proposal, context, record]) => ({
  proposal: {...approved, ...proposal}, context: {...host, ...context}, record: {...sample, ...record}
 }));
const input = fixtures.concat(invalid).map(x => JSON.stringify(x)).join('\n') + '\n{\n';
const result = spawnSync(executable, [], {input, encoding:'utf8', timeout:10_000});
if (result.error) throw result.error;
assert.equal(result.status, 0, result.stderr);
const output = result.stdout.trim().split(/\r?\n/).map(line => JSON.parse(line));
assert.equal(output.length, exercises.length + invalid.length + 1);
for (const [i, row] of exercises.entries()) {
  const oracle = runExercise(row);
  assert.equal(oracle.result, row[5]);
  assert.deepEqual(output[i], oracle, row[1]);
}
for (const [i, payload] of invalid.entries()) {
  const oracle = evaluate(payload.proposal, payload.context, payload.record);
  assert.equal(oracle.result, 'blocked');
  assert.deepEqual(output[fixtures.length+i], oracle);
}
assert.deepEqual(output.at(-1), {result:'blocked', reason:'Invalid JSON envelope.', simulatedEffects:0});
console.log(exercises.length + ' matching decisions, reasons and effect counts; ' + invalid.length + ' invalid trust inputs and malformed JSON blocked.');
