// An educational model of R_y(theta)|0>; no credentials, backend or QPU.
export function probabilityOne(degrees) {
  if (!Number.isFinite(degrees) || degrees < 0 || degrees > 180) {
    throw new RangeError('Rotation must be between 0 and 180 degrees.');
  }
  return Math.sin(degrees * Math.PI / 360) ** 2;
}

export function simulateShots(degrees, shots) {
  const probability = probabilityOne(degrees);
  if (!Number.isInteger(shots) || shots < 1 || shots > 1024) {
    throw new RangeError('Choose between 1 and 1024 simulated measurements.');
  }
  let state = 17;
  let ones = 0;
  for (let i = 0; i < shots; i++) {
    // Fixed seed for reproducibility. This is not a source of hardware randomness.
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    if (state / 4294967296 < probability) ones++;
  }
  return { zeros: shots - ones, ones };
}

export function initQubitDemo(root) {
  const form = root.querySelector('form');
  const angle = form.elements.rotation;
  const shots = form.elements.shots;
  const theory = root.querySelector('#qubit-theory');
  const result = root.querySelector('#qubit-result');
  const percent = new Intl.NumberFormat('en', { style: 'percent', maximumFractionDigits: 1 });
  const refresh = () => {
    theory.textContent = `Rotation ${angle.value}° · P(1) = ${percent.format(probabilityOne(angle.valueAsNumber))}`;
    result.textContent = 'Run the simulation to compare the expected probability with a sample.';
  };
  angle.addEventListener('input', refresh);
  shots.addEventListener('change', refresh);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const { zeros, ones } = simulateShots(angle.valueAsNumber, Number(shots.value));
    result.textContent = `Simulated measurements: ${zeros} zeros, ${ones} ones (${percent.format(ones / (zeros + ones))} ones).`;
  });
  refresh();
  form.hidden = false;
}
