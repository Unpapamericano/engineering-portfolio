(() => {
  const cards = [...document.querySelectorAll('[data-project-card]')];
  const filters = [...document.querySelectorAll('[data-filter]')];
  const count = document.querySelector('#work-count');

  if (!cards.length || !filters.length || !count) return;

  function applyFilter(category) {
    let visible = 0;
    for (const card of cards) {
      const show = category === 'all' || card.dataset.category === category;
      card.hidden = !show;
      if (show) visible++;
    }
    for (const filter of filters) {
      const active = filter.dataset.filter === category;
      filter.classList.toggle('is-active', active);
      filter.setAttribute('aria-pressed', String(active));
    }
    count.textContent = `${visible} ${visible === 1 ? 'project' : 'projects'}`;
  }

  for (const filter of filters) {
    filter.addEventListener('click', () => applyFilter(filter.dataset.filter));
  }
})();
