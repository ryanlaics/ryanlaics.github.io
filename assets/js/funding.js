// A single control keeps every Chinese title in the same visibility state.
(() => {
  const list = document.querySelector('#projects .record-table');
  list.classList.add('funding-list');
  const titles = [...list.querySelectorAll('.pub-card')].map(card => {
    const translation = document.createElement('span');
    translation.className = 'funding-zh';
    translation.id = card.id + '-zh';
    translation.lang = 'zh-CN';
    translation.textContent = card.dataset.titleZh;
    card.querySelector('.pub-title').after(translation);
    return translation;
  });
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'funding-toggle';
  toggle.setAttribute('aria-controls', titles.map(title => title.id).join(' '));
  function setExpanded(open) {
    for (const title of titles) title.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Hide all Chinese titles' : 'Show all Chinese titles';
  }
  setExpanded(false);
  toggle.onclick = () => setExpanded(toggle.getAttribute('aria-expanded') !== 'true');
  document.querySelector('#projects .section-title > .container').append(toggle);
})();
