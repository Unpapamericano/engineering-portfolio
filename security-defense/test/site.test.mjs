import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {test} from 'node:test';
import {resolve} from 'node:path';

const root = resolve(import.meta.dirname, '../..');
const home = readFileSync(resolve(root, 'index.html'), 'utf8');
const atlas = readFileSync(resolve(root, 'projects/index.html'), 'utf8');
const detail = readFileSync(resolve(root, 'projects/defensive-security-agent.html'), 'utf8');

test('portfolio landing page groups security use across the existing projects', () => {
  assert.match(home, /id="security"/);
  assert.match(home, /projects\/autonomous-scientific-agent\.html/);
  assert.match(home, /projects\/job-intelligence-platform\.html/);
  assert.match(home, /projects\/polars-expert-agent\.html/);
  assert.match(home, /not independently validated by cybersecurity experts/);
});

test('atlas registers the security agent and exposes its explained graph connections', () => {
  assert.match(atlas, /id="defensive-security"/);
  assert.match(atlas, /data-entry="defensive-security-agent"/);
  for (const file of ['autonomous-scientific-agent.html','job-intelligence-platform.html','polars-expert-agent.html','engineering-portfolio.html']) {
    assert.ok(existsSync(resolve(root, 'projects', file)), `missing connected page ${file}`);
  }
  assert.match(detail, /Connected projects/);
  assert.match(detail, /untrusted retrieved evidence/);
});
