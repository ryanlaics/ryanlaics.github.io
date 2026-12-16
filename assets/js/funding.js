// Keep the dates in the original records and reveal Chinese titles on demand.
(() => {
  const list = document.querySelector('#projects .record-table');
  const entries = [...list.querySelectorAll('.pub-card')];
  const switches = [];
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'funding-toggle';
  const lights = document.createElement('span');
  lights.setAttribute('aria-hidden','true');
  const label = document.createElement('span');
  toggle.append(lights,label);
  list.before(toggle);
  function update(){
    const all = entries.every(entry=>entry.classList.contains('funding-open'));
    label.textContent = all ? 'Hide Chinese titles' : 'Show all Chinese titles';
  }
  toggle.onclick = () => {
    const open = entries.some(entry=>!entry.classList.contains('funding-open'));
    switches.forEach(expand=>expand(open));
  };
  for (const card of entries) {
    const light = document.createElement('i');
    lights.append(light);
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
      light.classList.toggle('lit',open);
      update();
    }
    switches.push(expand);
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
