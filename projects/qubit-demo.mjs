// An educational model of R_y(theta)|0>; no credentials, backend or QPU.
export function probabilityOne(degrees) {
  if (!Number.isFinite(degrees) || degrees < 0 || degrees > 180) {
    throw new RangeError('Rotation must be between 0 and 180 degrees.');
  }
  return Math.sin(degrees * Math.PI / 360) ** 2;
}

export function shotSequence(degrees, shots) {
  const probability = probabilityOne(degrees);
  if (!Number.isInteger(shots) || shots < 1 || shots > 1024) {
    throw new RangeError('Choose between 1 and 1024 simulated measurements.');
  }
  let state = 17;
  const outcomes = [];
  for (let i = 0; i < shots; i++) {
    // Fixed seed for reproducibility. This is not a source of hardware randomness.
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    outcomes.push(Number(state / 4294967296 < probability));
  }
  return outcomes;
}

export function tallyShots(outcomes) {
  const ones = outcomes.reduce((total, outcome) => total + outcome, 0);
  return { zeros: outcomes.length - ones, ones };
}

export function simulateShots(degrees, shots) {
  return tallyShots(shotSequence(degrees, shots));
}

export function runCsv({ id, createdUtc, angle, outcomes }) {
  // Export only generated metadata and observed outcomes; do not generate a second sample.
  if (!/^[a-z0-9-]+$/.test(id) || !/^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/.test(createdUtc)) {
    throw new TypeError('Invalid generated simulation metadata.');
  }
  probabilityOne(angle);
  if (outcomes.length < 1 || outcomes.length > 1024 || outcomes.some(value => value !== 0 && value !== 1)) {
    throw new RangeError('Invalid simulation outcomes.');
  }
  const header = 'simulation_id,created_utc,angle_degrees,seed,shot_count,shot_index,outcome,source';
  const rows = outcomes.map((value, i) => `${id},${createdUtc},${angle},17,${outcomes.length},${i + 1},${value},browser_simulator`);
  return [header, ...rows, ''].join('\r\n');
}

export function initQubitDemo(root) {
  const form = root.querySelector('form');
  const angle = form.elements.rotation;
  const shots = form.elements.shots;
  const theory = root.querySelector('#qubit-theory');
  const result = root.querySelector('#qubit-result');
  const exports = root.querySelector('#qubit-exports');
  const runs = form.elements.run;
  const limit = 20;
  const history = new Map();
  const save = () => {
    const run = history.get(runs.value);
    if (!run) return;
    const data = new Blob([runCsv(run)], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(data);
    link.download = `qubit-${run.id}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };
  root.querySelector('#qubit-download').addEventListener('click', save);
  const percent = new Intl.NumberFormat('en', { style: 'percent', maximumFractionDigits: 1 });
  const refresh = () => {
    theory.textContent = `Rotation ${angle.value}° · P(1) = ${percent.format(probabilityOne(angle.valueAsNumber))}`;
    result.textContent = 'Run the simulation to compare the expected probability with a sample.';
  };
  angle.addEventListener('input', refresh);
  shots.addEventListener('change', refresh);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const theta = angle.valueAsNumber;
    const outcomes = shotSequence(theta, Number(shots.value));
    const { zeros, ones } = tallyShots(outcomes);
    const id = globalThis.crypto.randomUUID();
    history.set(id, { id, createdUtc: new Date().toISOString(), angle: theta, outcomes });
    runs.add(new Option(`${theta}° / ${outcomes.length} shots / ${id.slice(0, 8)}`, id), 0);
    runs.value = id;
    if (history.size > limit) {
      history.delete(history.keys().next().value);
      runs.remove(limit);
    }
    exports.hidden = false;
    if (form.elements.autoDownload.checked) save();
    result.textContent = `Simulated measurements: ${zeros} zeros, ${ones} ones (${percent.format(ones / (zeros + ones))} ones).`;
  });
  refresh();
  form.hidden = false;
}
