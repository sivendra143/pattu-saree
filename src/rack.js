const rack = document.querySelector('#rack');
if (rack) {
  const row = rack.querySelector('.rack__row:not(.rack__row--refl)');
  const figures = [...row.querySelectorAll('.hanger')];
  const reflections = [...rack.querySelectorAll('.rack__row--refl .hanger')];
  const filters = [...rack.querySelectorAll('[data-rack-filter]')];
  const labels = {all: 'All drapes', plain: 'Plain', checks: 'Checks'};
  const keys = figures.map(el => el.classList.contains('hanger--plaid') ? 'checks' : 'plain');
  reflections.forEach((el,i) => el.classList.toggle('hanger--plaid', keys[i] === 'checks'));
  const matches = (filter, key) => filter === 'all' || filter === key;
  filters.forEach(el => { el.querySelector('.chip__n').textContent = keys.filter(key=>matches(el.dataset.rackFilter,key)).length; });
  let selection = 0;
  function apply(index, announce = true) {
    selection = (index + filters.length) % filters.length;
    const filter = filters[selection].dataset.rackFilter;
    const visible = keys.map((key,i) => matches(filter,key) ? i : -1).filter(i => i >= 0);
    filters.forEach((el,i) => { el.classList.toggle('chip--on', i===selection); el.setAttribute('aria-pressed', String(i===selection)); });
    figures.forEach((el, i) => {
      const order = visible.indexOf(i);
      for (const hanger of [el, reflections[i]].filter(Boolean)) {
        hanger.hidden = order < 0;
        if (filter === 'all' || order < 0) hanger.style.removeProperty('--filter-x');
        else hanger.style.setProperty('--filter-x', `${50 + (order - (visible.length-1)/2) * Math.min(13, 73/visible.length)}%`);
      }
    });
    row.scrollLeft = 0;
    if (announce) rack.querySelector('.rack-status').textContent = `${labels[filter]}: ${visible.length} illustrated drapes.`;
  }
  filters.forEach((el,i) => el.addEventListener('click', ()=>apply(i)));
  rack.querySelectorAll('[data-rack-step]').forEach(el=>el.addEventListener('click',()=>apply(selection+Number(el.dataset.rackStep))));
  apply(0, false);
}
