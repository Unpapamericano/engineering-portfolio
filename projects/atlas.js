import { isTrailEdge, readTrail, writeTrail } from './atlas-trails.mjs';
import { initQubitDemo } from './qubit-demo.mjs';

const entries = [...document.querySelectorAll('[data-entry]')];
const nodes = [...document.querySelectorAll('.neuron')];
const fibers = [...document.querySelectorAll('.fiber')];
const byKey = new Map(entries.map(entry => [entry.dataset.entry, entry]));
const get = id => document.getElementById(id);
const cards = [...document.querySelectorAll('[data-trail]')];
const trails = new Map(cards.map(card => [card.dataset.trail, {
  title: card.querySelector('h3').textContent,
  keys: [...card.querySelectorAll('[data-stop]')].map(stop => stop.dataset.stop),
}]));
const previous = get('trail-prev');
const next = get('trail-next');
let selection = null;

function selectProject(key) {
  const entry = byKey.get(key);
  const related = [];
  for (const fiber of fibers) {
    const {a,b} = fiber.dataset;
    const active = a === key || b === key;
    fiber.classList.toggle('on', active);
    if (active) {
      const neighbor = byKey.get(a === key ? b : a);
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = neighbor.querySelector('a').href;
      link.textContent = neighbor.querySelector('strong').textContent;
      const explanation = document.createElement('p');
      explanation.textContent = fiber.dataset.reason;
      item.append(link, explanation);
      related.push(item);
    }
  }
  for (const node of nodes) {
    const active = node.dataset.key === key;
    node.classList.toggle('active', active);
    if (active) node.setAttribute('aria-current', 'true');
    else node.removeAttribute('aria-current');
  }
  get('tag').textContent = entry.dataset.group + ' / ' + entry.dataset.status;
  get('selected').textContent = entry.querySelector('strong').textContent;
  get('purpose').textContent = entry.querySelector('p').textContent;
  get('open').href = entry.querySelector('a').href;
  get('connections').replaceChildren(...related);
  get('project-picker').value = key;
}

function applyTrail(state) {
  selection = state;
  const trail = state && trails.get(state.slug);
  get('trail-nav').hidden = !trail;
  for (const node of nodes) node.classList.toggle('trail-node', Boolean(trail?.keys.includes(node.dataset.key)));
  for (const fiber of fibers) {
    fiber.classList.toggle('trail-edge', Boolean(trail && isTrailEdge(trail.keys, fiber.dataset.a, fiber.dataset.b)));
  }
  if (!trail) return;
  const { index } = state;
  const key = trail.keys[index];
  selectProject(key);
  get('trail-name').textContent = trail.title;
  get('trail-step').textContent = `Stop ${index + 1} of ${trail.keys.length} · ${get('selected').textContent}`;
  const prior = trail.keys[index - 1];
  const incoming = prior && fibers.find(({dataset: {a, b}}) => (a === prior && b === key) || (a === key && b === prior));
  get('trail-reason').textContent = incoming ? incoming.dataset.reason : 'Use Next stop to follow the highlighted route.';
  previous.disabled = index === 0;
  next.disabled = index === trail.keys.length - 1;
}

function changeTrail(state) {
  history.replaceState(null, '', writeTrail(location.href, state));
  applyTrail(state);
}

function chooseProject(key) {
  if (selection) {
    const index = trails.get(selection.slug).keys.indexOf(key);
    if (index >= 0) {
      changeTrail({ ...selection, index });
      return;
    }
    changeTrail(null);
  }
  selectProject(key);
}

for (const [button, offset] of [[previous, -1], [next, 1]]) {
  button.addEventListener('click', () => {
    if (!selection || button.disabled) return;
    changeTrail({ ...selection, index: selection.index + offset });
    if (button.disabled) (offset > 0 ? previous : next).focus();
  });
}
get('trail-exit').addEventListener('click', () => {
  // The fragment link still scrolls to the route list.
  changeTrail(null);
  cards[0].querySelector('.trail-start').focus();
});
for (const card of cards) card.querySelector('.trail-start').hidden = false;

for (const node of nodes) {
  node.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    chooseProject(node.dataset.key);
  });
}
get('picker-label').hidden = false;
get('project-picker').addEventListener('change', event => chooseProject(event.target.value));
selectProject(nodes[0].dataset.key);
const restoreTrail = () => applyTrail(readTrail(new URL(location.href), trails));
restoreTrail();
function filterDirectory() {
  const term = get('search').value.trim().toLowerCase();
  const area = get('area').value;
  let visible = 0;
  for (const entry of entries) {
    entry.hidden = !(area === 'All areas' || area === entry.dataset.group) ||
      !(entry.textContent + ' ' + entry.dataset.entry).toLowerCase().includes(term);
    if (!entry.hidden) visible++;
  }
  for (const family of document.querySelectorAll('.family')) {
    family.hidden = !family.querySelector('li:not([hidden])');
  }
  get('count').textContent = visible ? visible + (visible === 1 ? ' project shown' : ' projects shown') : 'No matches. Try another name or area.';
}

function restoreDirectoryState() {
  const prefix = '#directory?';
  const filtered = location.hash.startsWith(prefix);
  const params = new URLSearchParams(filtered ? location.hash.slice(prefix.length) : location.search);
  const query = params.get('q') || '';
  const area = params.get('area') || 'All areas';
  get('search').value = query;
  get('area').value = [...get('area').options].some(option => option.value === area) ? area : 'All areas';
  filterDirectory();
  if (params.has('q') || params.has('area')) reflectDirectoryState();
  if (filtered) get('directory').scrollIntoView();
}

function reflectDirectoryState() {
  const params = new URLSearchParams();
  const query = get('search').value.trim();
  const area = get('area').value;
  if (query) params.set('q', query); else params.delete('q');
  if (area !== 'All areas') params.set('area', area); else params.delete('area');
  const suffix = params.toString();
  const url = new URL(location.href);
  url.searchParams.delete('q');
  url.searchParams.delete('area');
  url.hash = 'directory' + (suffix ? '?' + suffix : '');
  history.replaceState(null, '', url);
}

get('controls').hidden = false;
get('search').addEventListener('input', () => { filterDirectory(); reflectDirectoryState(); });
get('area').addEventListener('change', () => { filterDirectory(); reflectDirectoryState(); });
window.addEventListener('popstate', () => {
  restoreTrail();
  restoreDirectoryState();
});
restoreDirectoryState();
initQubitDemo(get('quantum-lab'));
