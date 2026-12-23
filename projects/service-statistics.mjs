// Each count refers to distinct buyers in the same segment and observation period.
export function summarizeCohort(n, a, b, both = null) {
  const validCount = value => Number.isSafeInteger(value) && value >= 0;
  if (![n, a, b].every(validCount) || n < 1 || a > n || b > n) {
    throw new RangeError("Enter whole counts from the same cohort. Each signal count must fit within the total.");
  }
  const low = Math.max(0, a - (n - b));
  const high = Math.min(a, b);
  const bounds = [low / n, high / n];
  if (both === null) return {bounds};
  if (!validCount(both) || both < low || both > high) {
    throw new RangeError(`The joint count must be between ${low} and ${high} buyers.`);
  }
  const p = both / n;
  const z = 1.959963984540054;
  const scale = 1 + z * z / n;
  const center = (p + z * z / (2 * n)) / scale;
  const half = z / scale * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n));
  const denominator = Math.sqrt(a * (n - a) * b * (n - b));
  return {
    bounds, joint: p, interval: [both === 0 ? 0 : center - half, both === n ? 1 : center + half],
    conditional: a ? both / a : null,
    phi: denominator ? (both * n - a * b) / denominator : null,
  };
}
