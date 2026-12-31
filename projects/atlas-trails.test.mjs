import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { isTrailEdge, readTrail, writeTrail } from './atlas-trails.mjs';
import { probabilityOne, simulateShots } from './qubit-demo.mjs';

const origin = 'https://example.test/engineering-portfolio/projects/';
const trails = new Map([['evidence', { keys: ['a', 'b', 'c'] }]]);

test('a shared URL restores the correct stop alongside directory state', () => {
  const url = new URL('?q=sql&trail=evidence&step=2#directory?area=Analytics', origin);
  assert.deepEqual(readTrail(url, trails), { slug: 'evidence', index: 1 });
  const result = writeTrail(url, { slug: 'evidence', index: 2 });
  assert.equal(result.href, origin + '?q=sql&trail=evidence&step=3#directory?area=Analytics');
  assert.equal(url.searchParams.get('step'), '2');
  assert.equal(writeTrail(result, null).href, origin + '?q=sql#directory?area=Analytics');
});

test('missing, malformed and out-of-range stops fail safely', () => {
  for (const step of ['', '0', '-1', '1e0', '1.5', '4', '99999999999999999999']) {
    assert.equal(readTrail(new URL('?trail=evidence&step=' + step, origin), trails).index, 0);
  }
  assert.equal(readTrail(new URL('?trail=unlisted', origin), trails), null);
});

test('only consecutive stops are highlighted, in either edge direction', () => {
  assert.equal(isTrailEdge(['a', 'b', 'c'], 'b', 'a'), true);
  assert.equal(isTrailEdge(['a', 'b', 'c'], 'a', 'c'), false);
  assert.equal(isTrailEdge([], 'a', 'b'), false);
});

test('all editorial trail links and their ordered stops are generated', () => {
  const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
  const records = readFileSync(new URL('../atlas/trails.tsv', import.meta.url), 'utf8').trim();
  for (const line of records.split(/\r?\n/)) {
    const [slug, , , keys] = line.split('\t');
    const card = html.split(`data-trail="${slug}"`)[1]?.split('</article>')[0];
    assert.ok(card?.includes(`?trail=${slug}#atlas-map`), slug);
    assert.deepEqual([...card.matchAll(/data-stop="([^"]+)"/g)].map(match => match[1]), keys.split(','));
  }
  assert.match(html, /id="quantum-lab"/);
});

test('one-qubit probabilities match the rotation endpoints and midpoint', () => {
  assert.equal(probabilityOne(0), 0);
  assert.ok(Math.abs(probabilityOne(90) - 0.5) < 1e-12);
  assert.equal(probabilityOne(180), 1);
  assert.throws(() => probabilityOne(Infinity), RangeError);
});

test('simulated shots are bounded and reproducible', () => {
  assert.deepEqual(simulateShots(0, 32), { zeros: 32, ones: 0 });
  assert.deepEqual(simulateShots(180, 1024), { zeros: 0, ones: 1024 });
  const result = simulateShots(90, 256);
  assert.equal(result.zeros + result.ones, 256);
  assert.deepEqual(simulateShots(90, 256), result);
  assert.throws(() => simulateShots(90, 1025), RangeError);
});
