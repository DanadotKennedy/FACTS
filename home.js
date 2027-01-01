/* =========================================================================
   Home page. The scenario list comes from departments/<dept>/department.js,
   the same file FACTS reads, so a new scenario shows up here by itself.
   Drafts stay hidden. Pictures: thumb.jpg in the scenario folder (small),
   or turn.jpg when there is no thumb.
   ========================================================================= */
(() => {
  const $ = id => document.getElementById(id);
  const el = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const link = (page, dept, inc) => page + '?dept=' + encodeURIComponent(dept) + '&inc=' + encodeURIComponent(inc);
  let deptList = [], pending = null;
  const cards = [];

  // The data files call these, the same as they do on the FACTS page.
  window.FACTS = { departments(l) { deptList = l; }, department(d) { pending = d; } };

  function loadScript(src) {
    return new Promise((ok, no) => {
      const s = el('script', { src, onload: () => { s.remove(); ok(); }, onerror: () => { s.remove(); no(new Error('Could not load ' + src)); } });
      document.body.append(s);
    });
  }

  function card(dept, s) {
    const base = 'departments/' + dept.id + '/' + s.incident + '/';
    const img = el('img', { alt: '', loading: 'lazy', width: 640, height: 360 });
    const tries = ['turn.jpg', 'turn.png', 'turn.webp'];
    img.onerror = () => { if (tries.length) img.src = base + tries.shift(); else img.style.visibility = 'hidden'; };
    img.src = base + 'thumb.jpg';
    const li = el('li', {}, el('a', { href: link('facts.html', dept.id, s.incident) },
      img, el('b', { textContent: s.address }), el('span', { textContent: s.title || '' }), el('span', { textContent: s.incident })));
    cards.push({ li, text: [s.address, s.title, s.incident, dept.name].join(' ').toLowerCase() });
    return li;
  }

  async function scenarios() {
    const depts = [];
    for (const d of deptList) {
      try {
        pending = null;
        await loadScript('departments/' + d.id + '/department.js');
        const list = (pending.scenarios || []).filter(s => !s.draft);
        if (list.length) depts.push({ id: d.id, name: pending.name || d.name || d.id, list });
      } catch (e) { console.error(e); }
    }
    for (const d of depts) {
      const box = el('div', { className: 'group' });
      if (depts.length > 1) box.append(el('h3', { className: 'dept', textContent: d.name }));
      box.append(el('ul', { className: 'grid' }, ...d.list.map(s => card(d, s))));
      $('scenarios').append(box);
      for (const s of d.list) if (s.tactics) $('goatLinks').append(el('a', { className: 'btn main', href: link('fgoats.html', d.id, s.incident), textContent: 'Run ' + s.address }));
    }
    if (!depts.length) { $('none').textContent = 'The scenario list did not load. Try refreshing the page.'; $('none').hidden = false; }
    else search();
  }

  function search() {
    const words = $('find').value.toLowerCase().split(/\s+/).filter(Boolean);
    let n = 0;
    for (const c of cards) { const hit = words.every(w => c.text.includes(w)); c.li.hidden = !hit; if (hit) n++; }
    for (const g of document.querySelectorAll('.group')) g.hidden = !g.querySelector('li:not([hidden])');
    $('none').hidden = n > 0;
  }

  function samples() {
    for (const box of document.querySelectorAll('.sample')) {
      const img = box.querySelector('img'), btns = [...box.querySelectorAll('button')];
      for (const b of btns) {
        b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true');
        b.onclick = () => {
          btns.forEach(x => x.setAttribute('aria-pressed', x === b));
          img.src = 'home/' + box.dataset.sample + '-' + b.dataset.pic + '.jpg';
          img.alt = box.dataset.alt + ': ' + b.textContent;
        };
      }
    }
  }

  // Copy and save only work from the website, not from a double-clicked file.
  function sharing() {
    if (!/^https?:$/.test(location.protocol)) return;
    document.querySelectorAll('[data-save]').forEach(a => { a.hidden = false; });
    if (!navigator.clipboard) return;
    document.querySelectorAll('[data-copy]').forEach(b => {
      b.hidden = false;
      b.onclick = async () => {
        const url = new URL(b.dataset.copy, location.href.split(/[?#]/)[0]).href;
        try { await navigator.clipboard.writeText(url); b.textContent = 'Link copied'; }
        catch (e) { b.textContent = 'Could not copy'; }
        setTimeout(() => { b.textContent = 'Copy link'; }, 2000);
      };
    });
  }

  window.HOME = { start() { samples(); sharing(); $('find').oninput = search; scenarios(); } };
})();
