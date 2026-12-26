const entries = [...document.querySelectorAll('[data-entry]')];
const nodes = [...document.querySelectorAll('.neuron')];
const fibers = [...document.querySelectorAll('.fiber')];
const byKey = new Map(entries.map(entry => [entry.dataset.entry, entry]));
const get = id => document.getElementById(id);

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
  for (const node of nodes) node.classList.toggle('active', node.dataset.key === key);
  get('tag').textContent = entry.dataset.group + ' / ' + entry.dataset.status;
  get('selected').textContent = entry.querySelector('strong').textContent;
  get('purpose').textContent = entry.querySelector('p').textContent;
  get('open').href = entry.querySelector('a').href;
  get('connections').replaceChildren(...related);
  get('project-picker').value = key;
}

for (const node of nodes) {
  node.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    selectProject(node.dataset.key);
  });
}
get('picker-label').hidden = false;
get('project-picker').addEventListener('change', event => selectProject(event.target.value));
selectProject(nodes[0].dataset.key);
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
  history.replaceState(null, '', location.pathname + '#directory' + (suffix ? '?' + suffix : ''));
}

get('controls').hidden = false;
get('search').addEventListener('input', () => { filterDirectory(); reflectDirectoryState(); });
get('area').addEventListener('change', () => { filterDirectory(); reflectDirectoryState(); });
window.addEventListener('popstate', restoreDirectoryState);
restoreDirectoryState();
