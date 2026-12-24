import assert from 'node:assert/strict';
import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {test} from 'node:test';
import {resolve} from 'node:path';
import vm from 'node:vm';

const root = resolve(import.meta.dirname, '../..');
const home = readFileSync(resolve(root, 'index.html'), 'utf8');
const style = readFileSync(resolve(root, 'styles.css'), 'utf8');
const atlas = readFileSync(resolve(root, 'projects/index.html'), 'utf8');
const detail = readFileSync(resolve(root, 'projects/defensive-security-agent.html'), 'utf8');

test('portfolio landing page groups security use across the existing projects', () => {
  assert.match(home, /id="security"/);
  assert.match(home, /projects\/autonomous-scientific-agent\.html/);
  assert.match(home, /projects\/job-intelligence-platform\.html/);
  assert.match(home, /projects\/polars-expert-agent\.html/);
  assert.match(home, /not been independently validated by cybersecurity experts/);
  assert.match(home, /id="project-query" type="search"/);
  assert.match(home, /data-filter="security"/);
  assert.match(style, /prefers-reduced-motion/);
  assert.match(style, /max-width: 640px/);
  assert.doesNotMatch(home, /https:\/\/[^"']+\.js/);
});

test('all local links and assets on the redesigned landing page resolve', () => {
  const refs = [...home.matchAll(/(?:href|src|action)="([^"]+)"/g)].map(match=>match[1]);
  const missing = refs.filter(ref => {
    if (ref.startsWith('#') || /^https?:\/\//i.test(ref)) return false;
    const relative = decodeURIComponent(ref.split(/[?#]/,1)[0]);
    return relative.length > 0 && !existsSync(resolve(root, relative));
  });
  assert.deepEqual(missing, []);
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

test('portfolio filters update project visibility and the accessible result count', () => {
  const cards = ['data','data','ai','security'].map(category => ({dataset:{category},hidden:false}));
  const filters = ['all','ai','data','security'].map((category, index) => ({
    dataset:{filter:category},
    attributes:{'aria-pressed':String(index===0)},
    classList:{toggle(name, force) { this[name] = force; }},
    setAttribute(name, value) { this.attributes[name] = value; },
    addEventListener(name, callback) { this[name] = callback; }
  }));
  const count = {textContent:'4 projects'};
  const document = {querySelectorAll(selector) { return selector === '[data-project-card]' ? cards : filters; }, querySelector() { return count; }};
  vm.runInNewContext(readFileSync(resolve(root, 'portfolio.js'), 'utf8'), {document});
  filters[3].click();
  assert.deepEqual(cards.map(card=>card.hidden), [true,true,true,false]);
  assert.equal(count.textContent, '1 project');
  assert.equal(filters[3].attributes['aria-pressed'], 'true');
  filters[0].click();
  assert.deepEqual(cards.map(card=>card.hidden), [false,false,false,false]);
  assert.equal(count.textContent, '4 projects');
});

test('search fallback omits form values and all public pages link to privacy information', () => {
  const form = home.match(/<form class="search-form"[\s\S]*?<\/form>/)[0];
  assert.doesNotMatch(form, /\bname=/);
  const pages = ['index.html', 'prompt-safety/index.html', ...readdirSync(resolve(root, 'projects'))
    .filter(name => name.endsWith('.html')).map(name => 'projects/' + name)];
  for (const path of pages) {
    const html = readFileSync(resolve(root, path), 'utf8');
    assert.match(html, /name="referrer" content="no-referrer"/, path);
    assert.ok(html.includes('href="' + (path.includes('/') ? '../' : '') + 'privacy.html"'), path);
  }
});

test('explorer preserves the published 2023 coverage and signed growth values', () => {
  const page = readFileSync(resolve(root, 'global-explorer.html'), 'utf8');
  const snapshot = page.match(/const rows=(\[.*?\]), texts=/);
  assert.ok(snapshot, 'Expected the embedded World Bank snapshot');
  const economies = JSON.parse(snapshot[1]);
  assert.equal(economies.length, 217);
  assert.equal(new Set(economies.map(row => row[0])).size, 217);
  assert.deepEqual([6, 7, 8].map(column =>
    economies.filter(row => Number.isFinite(row[column])).length
  ), [180, 204, 204]);
  assert.equal(economies.filter(row => row.slice(6, 9).every(Number.isFinite)).length, 178);
  assert.ok(economies.find(row => row[0] === 'DEU')[8] < 0);
  assert.ok(economies.every(row => row[6] === null || (row[6] >= 0 && row[6] <= 100)));
});
