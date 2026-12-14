// Keep the dates in the original records and reveal Chinese titles on demand.
(() => {
  const list = document.querySelector('#projects .record-table');
  const entries = [...list.querySelectorAll('.pub-card')];
  for (const card of entries) {
    const title = card.querySelector('.pub-title');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'funding-name';
    button.append(title.firstElementChild);
    title.append(button);
    const translation = document.createElement('span');
    translation.className = 'funding-zh';
    translation.id = card.id+'-zh';
    translation.lang = 'zh-CN';
    translation.textContent = card.dataset.titleZh;
    translation.hidden = true;
    title.after(translation);
    button.setAttribute('aria-controls',translation.id);
    function expand(open) {
      translation.hidden = !open;
      button.setAttribute('aria-expanded',String(open));
      card.classList.toggle('funding-open',open);
    }
    expand(false);
    card.onclick = () => {
      if (!window.getSelection().isCollapsed) return;
      expand(translation.hidden);
    };
    card.addEventListener('focus',()=>expand(true));
    card.addEventListener('funding-link',()=>expand(true));
  }
  list.classList.add('funding-list');
  function followLink(){
    const entry=entries.find(e=>'#'+e.id===location.hash);
    if(entry)entry.dispatchEvent(new Event('funding-link'));
  }
  window.addEventListener('hashchange',followLink);
  followLink();
})();
