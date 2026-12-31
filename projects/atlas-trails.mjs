export function readTrail(url, trails) {
  const slug = url.searchParams.get('trail');
  const trail = trails.get(slug);
  if (!trail) return null;
  const rawStep = url.searchParams.get('step');
  const step = /^\d+$/.test(rawStep ?? '') ? Number(rawStep) : 1;
  return { slug, index: Number.isSafeInteger(step) && step > 0 && step <= trail.keys.length ? step - 1 : 0 };
}

export function writeTrail(url, selection) {
  const result = new URL(url);
  for (const key of ['trail', 'step']) result.searchParams.delete(key);
  if (selection) {
    result.searchParams.set('trail', selection.slug);
    if (selection.index > 0) result.searchParams.set('step', String(selection.index + 1));
  }
  return result;
}

export function isTrailEdge(keys, a, b) {
  return keys.some((key, index) => index > 0 && (
    (key === a && keys[index - 1] === b) || (key === b && keys[index - 1] === a)
  ));
}
