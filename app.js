/* =========================================================================
   FACTS engine. No scenario content lives in this file.
   Data comes from: data/positions.js, scenarios/index.js,
   scenarios/<incident>/scenario.js  (+ photos in the same folder)
   ========================================================================= */
(function () {
  'use strict';

  // ---------------------------------------------------------------------
  // Constants
  // ---------------------------------------------------------------------
  const STAGES = [
    { key: 'mdt',     label: 'MDT',     n: 0 },
    { key: 'turn',    label: 'Turn',    n: 1 },
    { key: 'apron',   label: 'Apron',   n: 2 },
    { key: 'arrival', label: 'Arrival', n: 3 }
  ];
  const PHOTO_EXTS = ['jpg', 'jpeg', 'png', 'webp'];
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }
  };
  const LS = {
    lastInc: 'facts.lastIncident',
    position: 'facts.position',
    timerMode: 'facts.timerMode',
    reserve: inc => 'facts.reserve.' + inc
  };

  // ---------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------
  const S = {
    positions: {},
    index: [],
    sc: null,               // current scenario
    stage: 0,
    card: 'standard',
    reserve: [],
    tab: 'units',
    position: store.get(LS.position) || 'all',
    revealed: new Set(),
    photos: {},             // slot -> url that loaded (or blob url)
    cadShown: new Set(),
    seen: { caution: false, priors: false, threeSixty: false },
    debrief: new Set(),
    cueOpen: false,
    timer: { total: 45, left: 45, elapsed: 0, running: false, id: null }
  };

  // ---------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------
  const $ = id => document.getElementById(id);
  const esc = v => String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const show = (el, on) => el.classList.toggle('hidden', !on);
  const fmt = s => {
    const neg = s < 0; s = Math.abs(s);
    return (neg ? '-' : '') + String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  };
  const etaToMin = eta => {
    const m = /^(\d+):(\d+)$/.exec(eta || '');
    return m ? (+m[1]) + (+m[2]) / 60 : 999;
  };
  const minToEta = min => {
    const m = Math.max(0, Math.round(min));
    return String(m).padStart(2, '0') + ':00';
  };
  function toast(msg) {
    const t = $('toast');
    t.textContent = msg; show(t, true);
    clearTimeout(toast._id);
    toast._id = setTimeout(() => show(t, false), 2200);
  }

  // Run card rows can be written as arrays (short) or objects (long).
  function normUnit(u) {
    if (Array.isArray(u)) {
      const extra = u[4] || {};
      u = { unit: u[0], role: u[1], eta: u[2], status: u[3], ...extra };
    }
    const role = u.role || '';
    return {
      unit: u.unit || '?',
      role,
      eta: u.eta || '--:--',
      status: (u.status || 'Enroute'),
      firstDue: !!u.firstDue,
      tanker: u.tanker != null ? !!u.tanker : /tanker|tender/i.test(role)
    };
  }
  const clone = o => JSON.parse(JSON.stringify(o));

  // Load a script tag (works from GitHub Pages AND from a double-clicked file)
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const el = document.createElement('script');
      el.src = src;
      el.onload = () => { el.remove(); resolve(); };
      el.onerror = () => { el.remove(); reject(new Error('Could not load ' + src)); };
      document.body.appendChild(el);
    });
  }

  // Try slot.jpg, slot.jpeg, slot.png, slot.webp in the scenario folder.
  function findPhoto(slot) {
    if (S.photos[slot]) return Promise.resolve(S.photos[slot]);
    const base = 'scenarios/' + S.sc.incident + '/';
    const named = S.sc.images && S.sc.images[slot];
    const tries = named ? [base + named] : PHOTO_EXTS.map(x => base + slot + '.' + x);
    return new Promise(resolve => {
      let i = 0;
      const next = () => {
        if (i >= tries.length) return resolve(null);
        const url = tries[i++];
        const img = new Image();
        img.onload = () => { S.photos[slot] = url; resolve(url); };
        img.onerror = next;
        img.src = url;
      };
      next();
    });
  }
  const expectedName = slot =>
    (S.sc.images && S.sc.images[slot]) || (slot + '.jpg');

  // ---------------------------------------------------------------------
  // Public data hooks (called by the data files)
  // ---------------------------------------------------------------------
  const FACTS = window.FACTS = {
    positions(p) { S.positions = p; },
    index(list) { S.index = list; },
    scenario(sc) { FACTS._pending = sc; },
    start
  };

  // ---------------------------------------------------------------------
  // Startup
  // ---------------------------------------------------------------------
  function start() {
    buildStaticUI();
    bindEvents();
    const picker = $('scenarioPicker');
    picker.innerHTML = S.index.map(s =>
      `<option value="${esc(s.incident)}">${esc(s.incident)} · ${esc(s.address)}${s.title ? ' · ' + esc(s.title) : ''}</option>`
    ).join('');
    const qs = new URLSearchParams(location.search).get('inc');
    const want = qs || store.get(LS.lastInc);
    const first = S.index.find(s => s.incident === want) || S.index[0];
    if (!first) { toast('No scenarios listed in scenarios/index.js'); return; }
    openScenario(first.incident);
  }

  async function openScenario(inc) {
    try {
      FACTS._pending = null;
      await loadScript('scenarios/' + inc + '/scenario.js');
      if (!FACTS._pending) throw new Error('scenario.js did not call FACTS.scenario(...)');
      const sc = FACTS._pending;
      sc.incident = sc.incident || inc;
      sc.runCards = sc.runCards || {};
      sc.runCards.standard = (sc.runCards.standard || []).map(normUnit);
      sc.runCards.reserve = (sc.runCards.reserve || sc.runCards.standard).map(normUnit);
      S.sc = sc;
      store.set(LS.lastInc, inc);
      $('scenarioPicker').value = inc;
      try {
        const url = new URL(location.href);
        url.searchParams.set('inc', inc);
        history.replaceState(null, '', url);
      } catch (e) { /* not allowed in some embedded viewers */ }
      Object.values(S.photos).forEach(u => u && u.startsWith('blob:') && URL.revokeObjectURL(u));
      S.photos = {};
      S.reserve = loadReserve();
      resetDrill(true);
      renderScenario();
    } catch (e) {
      console.error(e);
      toast(e.message);
    }
  }

  function loadReserve() {
    try {
      const saved = store.get(LS.reserve(S.sc.incident));
      if (saved) return JSON.parse(saved).map(normUnit);
    } catch (e) { /* ignore */ }
    return clone(S.sc.runCards.reserve);
  }
  function saveReserve() {
    try { store.set(LS.reserve(S.sc.incident), JSON.stringify(S.reserve)); } catch (e) { /* ignore */ }
  }

  // ---------------------------------------------------------------------
  // Static UI (stage + position buttons)
  // ---------------------------------------------------------------------
  function buildStaticUI() {
    $('stageNav').innerHTML = STAGES.map(s =>
      `<button data-stage="${s.n}">${s.n}: ${s.label}</button>`).join('');
    const pos = Object.keys(S.positions);
    $('positionNav').innerHTML =
      pos.map(k => `<button data-pos="${k}" title="${esc(S.positions[k].label)}">${esc(S.positions[k].label)}</button>`).join('') +
      `<button data-pos="all">All</button>`;
    if (S.position !== 'all' && !S.positions[S.position]) S.position = 'all';
    if (store.get(LS.timerMode) === '120') setTimerMode(120);
  }

  // ---------------------------------------------------------------------
  // Render: scenario-wide pieces
  // ---------------------------------------------------------------------
  function renderScenario() {
    const sc = S.sc, d = sc.dispatch || {}, a = sc.address || {};
    document.title = 'FACTS — ' + (a.street || sc.incident);
    $('mdtDept').textContent = sc.department || '';
    $('mdtInc').textContent = sc.incident;
    $('mdtCallType').textContent = d.callType || 'Incident';
    $('mdtDeterminant').textContent = d.determinant || '';
    show($('mdtDeterminant'), !!d.determinant);
    $('mdtDispatched').textContent = 'Dispatched: ' + (d.time || '') + (d.distance ? ' • ' + d.distance : '');
    $('mdtStreet').textContent = a.street || '';
    $('mdtCity').innerHTML = esc(a.city || '') +
      (a.hydrant === false || a.waterNote ? ` <span class="dim">•</span> <span class="amber-t">${esc(a.waterNote || 'Non-hydranted')}</span>` : '');
    $('mdtCross').textContent = a.cross || '';
    $('mdtBox').textContent = a.box ? 'BOX: ' + a.box : '';
    $('mdtAlarm').textContent = d.alarm || 1;
    $('mdtSector').textContent = sc.department || '';
    $('mdtTac1').textContent = d.primaryTac || '';
    $('mdtTac2').textContent = d.altTac || '';

    // Info
    const p = sc.premise || {};
    $('panelInfo').innerHTML = `
      <div class="card">
        <div class="card-head cyan-t">Premise &amp; construction</div>
        <p>${esc(p.summary || 'No premise information.')}</p>
        <div class="facts">${(p.facts || []).map(f =>
          `<div class="fact"><div class="lbl">${esc(f[0])}</div><b class="${f[2] === 'warn' ? 'amber-t' : ''}">${esc(f[1])}</b></div>`).join('')}
        </div>
      </div>`;

    // Caution
    const c = sc.caution;
    const cautionBtn = document.querySelector('[data-tab="caution"]');
    show(cautionBtn, !!c);
    $('panelCaution').innerHTML = c ? `
      <div class="card caution-card">
        <div class="card-head amber-t">⚠ ${esc(c.title || 'Premise alert')}</div>
        <p class="big">${esc(c.text || '')}</p>
        ${c.note ? `<div class="note">Tactical note: ${esc(c.note)}</div>` : ''}
      </div>` : '';

    // Priors
    const pr = sc.priors || [];
    $('priorCount').textContent = pr.length;
    $('panelPriors').innerHTML = `
      <table class="table"><thead><tr><th>Date</th><th>Call type</th><th>Unit</th><th>Notes</th></tr></thead>
      <tbody>${pr.map(r => `<tr><td class="mono">${esc(r[0])}</td><td class="cyan-t b">${esc(r[1])}</td><td class="mono">${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join('') ||
        '<tr><td colspan="4" class="dim">No prior calls.</td></tr>'}</tbody></table>`;

    // Caller
    const cl = sc.caller || {};
    $('panelCaller').innerHTML = `
      <div class="card">
        <div class="card-head cyan-t">911 reporting party</div>
        <div class="b">${esc(cl.who || 'Unknown')}</div>
        <p>"${esc(cl.says || '')}"</p>
        ${cl.note ? `<div class="dim small">${esc(cl.note)}</div>` : ''}
      </div>`;

    // Aerial
    $('aerialHead').textContent = 'Aerial / Overhead — ' + (a.street || '');
    $('aerialFile').textContent = 'scenarios/' + sc.incident + '/' + expectedName('aerial');
    $('aerialNotes').innerHTML = (sc.aerial || []).map(n =>
      `<div class="card"><div class="card-head cyan-t">${esc(n[0])}</div><p>${esc(n[1])}</p></div>`).join('');
    loadAerial();

    // 360
    const t = sc.threeSixty || {};
    const sides = { A: 'Alpha (front)', B: 'Bravo', C: 'Charlie (rear)', D: 'Delta' };
    $('threeSixtyBody').innerHTML = `<div class="sides">${Object.keys(sides).map(k =>
      `<div class="card"><div class="card-head green-t">Side ${k}: ${sides[k]}</div><p>${esc(t[k] || 'Nothing reported.')}</p></div>`).join('')}</div>`;

    // Injects
    $('injectList').innerHTML = (sc.injects || []).map((inj, i) =>
      `<button class="inject" data-inject="${i}"><b>${i + 1}. ${esc(inj[0])}</b><span>${esc(inj[1])}</span></button>`).join('') ||
      '<div class="dim">No injects in this scenario.</div>';

    renderUnits();
    renderCad();
    renderDebrief();
    setStage(0);
  }

  // ---------------------------------------------------------------------
  // Units / run cards
  // ---------------------------------------------------------------------
  const activeCard = () => S.card === 'standard' ? S.sc.runCards.standard : S.reserve;

  function renderUnits() {
    const list = activeCard();
    $('unitCount').textContent = list.length;
    const fd = list.find(u => u.firstDue && u.status.toUpperCase() !== 'OOS') || list[0];
    $('mdtUnit').textContent = fd ? fd.unit : '';
    show($('mdtReserveFlag'), S.card === 'reserve');
    $('unitsGrid').innerHTML = list.map(u => {
      const oos = u.status.toUpperCase() === 'OOS';
      const cls = oos ? 'oos' : u.firstDue ? 'first' : u.tanker ? 'tanker' : '';
      return `<div class="unit ${cls}">
        <span class="u-name">${u.firstDue ? '★ ' : ''}${esc(u.unit)}</span>
        <span class="u-role">${esc(u.role)}</span>
        <span class="u-eta mono">ETA ${esc(oos ? '--:--' : u.eta)}</span>
        <span class="u-status ${oos ? 'red' : 'cyan'}">${oos ? 'OOS' : esc(u.status)}</span>
      </div>`;
    }).join('');
    document.querySelectorAll('#cardNav [data-card]').forEach(b =>
      b.classList.toggle('on', b.dataset.card === S.card));
    const hc = $('hudCard');
    hc.textContent = S.card === 'standard' ? 'Standard card' : 'Reserve card';
    hc.className = 'pill ' + (S.card === 'standard' ? 'blue' : 'amber');
  }

  function setCard(mode) { S.card = mode; renderUnits(); }

  // ---------------------------------------------------------------------
  // Reserve editor (tap-based, minimal typing)
  // ---------------------------------------------------------------------
  function openReserveEditor() {
    $('reserveInc').textContent = S.sc.incident + ' · ' + (S.sc.address.street || '');
    renderReserveEditor();
    openModal('modalReserve');
  }

  function renderReserveEditor() {
    $('reserveRows').innerHTML = `
      <div class="rrow rhead"><span></span><span>Unit</span><span>Role</span><span>ETA</span><span>Status</span><span></span></div>` +
      S.reserve.map((u, i) => {
        const oos = u.status.toUpperCase() === 'OOS';
        return `<div class="rrow ${oos ? 'oos' : ''}" data-row="${i}">
          <button class="star ${u.firstDue ? 'on' : ''}" data-act="first" title="Set as first due">★</button>
          <input class="mono" data-field="unit" value="${esc(u.unit)}" />
          <input data-field="role" value="${esc(u.role)}" />
          <span class="eta">
            <button data-act="eta-" title="1 minute sooner">−</button>
            <span class="mono">${esc(oos ? '--:--' : u.eta)}</span>
            <button data-act="eta+" title="1 minute later">+</button>
          </span>
          <button class="status ${oos ? 'red' : 'cyan'}" data-act="status">${oos ? 'OOS' : 'Enroute'}</button>
          <span class="row-tools">
            <button data-act="up" title="Move up">▲</button>
            <button data-act="down" title="Move down">▼</button>
            <button data-act="del" title="Remove">✕</button>
          </span>
        </div>`;
      }).join('');

    const inCard = new Set(S.reserve.map(u => u.unit));
    const extra = S.sc.runCards.standard.filter(u => !inCard.has(u.unit));
    $('resAddPick').innerHTML = `<option value="">+ Add a unit…</option>` +
      extra.map(u => `<option value="std:${esc(u.unit)}">${esc(u.unit)} (${esc(u.role)})</option>`).join('') +
      `<option value="new">New unit (type a name)</option>`;
  }

  function reserveChanged() {
    saveReserve();
    renderReserveEditor();
    if (S.card === 'reserve') renderUnits();
    $('resSavedNote').textContent = 'Saved on this computer.';
  }

  function reserveRowAction(i, act) {
    const r = S.reserve, u = r[i];
    if (!u) return;
    switch (act) {
      case 'first': r.forEach((x, j) => { x.firstDue = j === i; }); break;
      case 'eta-':
      case 'eta+': {
        const cur = etaToMin(u.eta);
        u.eta = minToEta((cur === 999 ? 8 : cur) + (act === 'eta+' ? 1 : -1));
        if (u.status.toUpperCase() === 'OOS') u.status = 'Enroute';
        break;
      }
      case 'status': u.status = u.status.toUpperCase() === 'OOS' ? 'Enroute' : 'OOS'; break;
      case 'up': if (i > 0) [r[i - 1], r[i]] = [r[i], r[i - 1]]; break;
      case 'down': if (i < r.length - 1) [r[i + 1], r[i]] = [r[i], r[i + 1]]; break;
      case 'del': r.splice(i, 1); break;
    }
    reserveChanged();
  }

  function reserveCopyText() {
    const pad = (s, n) => (s + ',').padEnd(n);
    const lines = S.reserve.map(u => {
      const extra = u.firstDue ? ", { firstDue: true }" : '';
      return `      [${pad(`'${u.unit}'`, 10)}${pad(`'${u.role}'`, 32)}'${u.eta}', '${u.status}'${extra}]`;
    });
    return '    reserve: [\n' + lines.join(',\n') + '\n    ]';
  }

  // ---------------------------------------------------------------------
  // Stages
  // ---------------------------------------------------------------------
  function setStage(n) {
    S.stage = (n + STAGES.length) % STAGES.length;
    document.querySelectorAll('#stageNav [data-stage]').forEach(b =>
      b.classList.toggle('on', +b.dataset.stage === S.stage));
    const isMdt = S.stage === 0;
    show($('mdtView'), isMdt);
    show($('photoView'), !isMdt);
    if (!isMdt) renderPhotoStage();
    renderPrompts();
  }

  async function renderPhotoStage() {
    const st = STAGES[S.stage];
    const cfg = (S.sc.stages || {})[st.key] || {};
    $('hudStage').textContent = 'Stage ' + st.n + ': ' + st.label;
    $('hudTitle').textContent = cfg.title || st.label;
    $('hudCue').textContent = cfg.cue || '';
    $('phTitle').textContent = 'Stage ' + st.n + ': ' + (cfg.title || st.label);
    $('phFile').textContent = 'scenarios/' + S.sc.incident + '/' + expectedName(st.key);
    $('phCue').textContent = cfg.cue || '';
    show($('phCue'), !!cfg.cue);
    $('btnCue').textContent = S.cueOpen ? 'Hide description' : 'Show description';
    show($('hudCue'), S.cueOpen && !!cfg.cue);
    show($('btnCue'), !!cfg.cue);

    const img = $('stageImg');
    show(img, false); show($('stagePlaceholder'), false);
    const url = await findPhoto(st.key);
    if (STAGES[S.stage].key !== st.key) return; // user moved on
    if (url) { img.src = url; img.alt = cfg.title || st.label; show(img, true); }
    else show($('stagePlaceholder'), true);
  }

  async function loadAerial() {
    show($('aerialImg'), false); show($('aerialPlaceholder'), false);
    const url = await findPhoto('aerial');
    if (url) { $('aerialImg').src = url; show($('aerialImg'), true); }
    else show($('aerialPlaceholder'), true);
  }

  function usePhotoFile(slot, file) {
    if (!file || !file.type.startsWith('image/')) return;
    if (S.photos[slot] && S.photos[slot].startsWith('blob:')) URL.revokeObjectURL(S.photos[slot]);
    S.photos[slot] = URL.createObjectURL(file);
    if (slot === 'aerial') loadAerial(); else renderPhotoStage();
    toast('Photo loaded for this session. To keep it, save it as ' + expectedName(slot) + ' in the scenario folder.');
  }

  // ---------------------------------------------------------------------
  // Position prompts
  // ---------------------------------------------------------------------
  function promptsFor(posKey, stageKey) {
    const specific = (((S.sc.prompts || {})[stageKey] || {})[posKey]) || [];
    const generic = ((S.positions[posKey] || {}).prompts || {})[stageKey] || [];
    return [
      ...specific.map(p => ({ q: p[0], a: p[1], here: true })),
      ...generic.map(p => ({ q: p[0], a: p[1], here: false }))
    ];
  }

  function renderPrompts() {
    document.querySelectorAll('#positionNav [data-pos]').forEach(b =>
      b.classList.toggle('on', b.dataset.pos === S.position));
    const st = STAGES[S.stage];
    $('promptStageLabel').textContent = 'Stage ' + st.n + ': ' + st.label;
    const keys = S.position === 'all' ? Object.keys(S.positions) : [S.position];
    $('promptList').innerHTML = keys.map(k => {
      const pos = S.positions[k];
      const list = promptsFor(k, st.key);
      if (!list.length) return '';
      return `<div class="pos-block">
        ${keys.length > 1 ? `<div class="pos-label">${esc(pos.label)}</div>` : ''}
        ${list.map((p, i) => {
          const id = st.key + '|' + k + '|' + i;
          const open = S.revealed.has(id);
          return `<button class="prompt ${open ? 'open' : ''} ${p.here ? 'here' : ''}" data-prompt="${esc(id)}">
            ${p.here ? '<span class="here-tag">This address</span>' : ''}
            <span class="q">${esc(p.q)}</span>
            ${p.a ? `<span class="a">${esc(p.a)}</span>` : ''}
          </button>`;
        }).join('')}
      </div>`;
    }).join('') || '<div class="dim">No prompts for this stage.</div>';
  }

  function setPosition(k) {
    S.position = k;
    store.set(LS.position, k);
    renderPrompts();
  }

  function togglePanel(force) {
    const hide = force != null ? !force : !$('promptPanel').classList.contains('hidden');
    show($('promptPanel'), !hide);
    show($('btnShowPanel'), hide);
  }

  // ---------------------------------------------------------------------
  // CAD
  // ---------------------------------------------------------------------
  function renderCad() {
    const cad = S.sc.cad || [];
    const items = cad.map((c, i) => ({ ...c, i }))
      .filter(c => c.at == null || S.cadShown.has(c.i))
      .reverse();
    $('cadList').innerHTML = items.map(c =>
      `<div class="cad-row ${c.at != null ? 'update' : ''}"><span class="dim">${esc(c.time || '')}</span><b>${esc(c.from || '')}</b><span>${esc(c.text)}</span></div>`
    ).join('');
    const pending = cad.some((c, i) => c.at != null && !S.cadShown.has(i));
    const btn = $('btnDropCad');
    btn.disabled = !pending;
    const nxt = cad.find((c, i) => c.at != null && !S.cadShown.has(i));
    btn.textContent = pending ? `+ Drop next update (auto at ${nxt.at}s)` : '✓ All updates dropped';
  }
  function dropNextCad() {
    const cad = S.sc.cad || [];
    const i = cad.findIndex((c, j) => c.at != null && !S.cadShown.has(j));
    if (i < 0) return;
    S.cadShown.add(i);
    renderCad();
    if (S.stage !== 0) toast('New CAD comment on the MDT');
  }

  // ---------------------------------------------------------------------
  // MDT tabs
  // ---------------------------------------------------------------------
  function setTab(tab) {
    S.tab = tab;
    if (tab === 'caution') S.seen.caution = true;
    if (tab === 'priors') S.seen.priors = true;
    document.querySelectorAll('#mdtTabbar [data-tab]').forEach(b => {
      b.classList.toggle('on', b.dataset.tab === tab);
      if (b.dataset.tab === 'caution' && tab === 'caution') b.classList.remove('glow');
    });
    document.querySelectorAll('.tabbody [data-panel]').forEach(p =>
      show(p, p.dataset.panel === tab));
  }

  // ---------------------------------------------------------------------
  // Timer
  // ---------------------------------------------------------------------
  function setTimerMode(total) {
    const t = S.timer;
    t.total = total;
    if (!t.running) t.left = total;
    $('btnTimerMode').textContent = total === 45 ? '45s' : '2:00';
    store.set(LS.timerMode, String(total));
    updateTimer();
  }
  function updateTimer() {
    const t = S.timer;
    const txt = fmt(t.left);
    $('timerDisplay').textContent = txt;
    $('hudTimer').textContent = txt;
    $('timerDisplay').classList.toggle('late', t.left <= 0);
    $('btnTimerStart').textContent = t.running ? 'Pause' : (t.elapsed ? 'Resume' : 'Start');
    $('btnTimerStart').classList.toggle('pause', t.running);
  }
  function toggleTimer() {
    const t = S.timer;
    if (t.running) {
      clearInterval(t.id); t.running = false;
    } else {
      t.running = true;
      t.id = setInterval(() => {
        t.left--; t.elapsed++;
        (S.sc.cad || []).forEach((c, i) => {
          if (c.at != null && t.elapsed === c.at && !S.cadShown.has(i)) { S.cadShown.add(i); renderCad(); if (S.stage !== 0) toast('New CAD comment on the MDT'); }
        });
        updateTimer();
      }, 1000);
    }
    updateTimer();
  }
  function resetTimer() {
    const t = S.timer;
    clearInterval(t.id);
    t.running = false; t.left = t.total; t.elapsed = 0;
    updateTimer();
  }

  // ---------------------------------------------------------------------
  // Injects
  // ---------------------------------------------------------------------
  function fireInject(i) {
    const inj = (S.sc.injects || [])[i];
    if (!inj) return;
    $('injectText').textContent = inj[0] + ': ' + inj[1];
    show($('injectBanner'), true);
    closeModals();
  }

  // ---------------------------------------------------------------------
  // Debrief
  // ---------------------------------------------------------------------
  function renderDebrief() {
    const extra = S.sc.debrief || {};
    $('debriefCols').innerHTML = Object.keys(S.positions).map(k => {
      const items = [...(extra[k] || []), ...(S.positions[k].debrief || [])];
      return `<div class="db-col"><div class="pos-label">${esc(S.positions[k].label)}</div>
        ${items.map((txt, i) => {
          const id = k + '|' + i;
          return `<label class="db-item"><input type="checkbox" data-db="${esc(id)}" ${S.debrief.has(id) ? 'checked' : ''}/> <span>${esc(txt)}</span></label>`;
        }).join('')}</div>`;
    }).join('');
  }
  function openDebrief() {
    $('dbElapsed').textContent = fmt(S.timer.elapsed);
    $('dbCard').textContent = S.card === 'standard' ? 'Standard' : 'Reserve';
    const c = S.seen.caution, p = S.seen.priors;
    $('dbCaution').textContent = c && p ? 'Both checked' : c ? 'Caution checked' : p ? 'Priors only' : 'Not checked';
    $('dbCaution').className = c ? 'green-t' : 'red-t';
    $('db360').textContent = S.seen.threeSixty ? 'Requested' : 'Not requested';
    $('db360').className = S.seen.threeSixty ? 'green-t' : 'red-t';
    openModal('modalDebrief');
  }

  function resetDrill(silent) {
    resetTimer();
    S.cadShown = new Set();
    S.seen = { caution: false, priors: false, threeSixty: false };
    S.debrief = new Set();
    S.revealed = new Set();
    S.cueOpen = false;
    show($('badge360'), false);
    show($('injectBanner'), false);
    const cb = document.querySelector('[data-tab="caution"]');
    if (cb) cb.classList.add('glow');
    if (S.sc) { renderCad(); renderDebrief(); setTab('units'); setStage(0); }
    closeModals();
    if (!silent) toast('Drill reset');
  }

  // ---------------------------------------------------------------------
  // Modals
  // ---------------------------------------------------------------------
  function openModal(id) {
    closeModals();
    show($(id), true);
    if (id === 'modal360') { S.seen.threeSixty = true; show($('badge360'), true); }
  }
  function closeModals() {
    document.querySelectorAll('.modal').forEach(m => show(m, false));
  }

  // ---------------------------------------------------------------------
  // Events
  // ---------------------------------------------------------------------
  function bindEvents() {
    $('scenarioPicker').addEventListener('change', e => openScenario(e.target.value));

    document.addEventListener('click', e => {
      const t = e.target.closest('button, [data-close]');
      if (!t) {
        if (e.target.classList.contains('modal')) closeModals();
        return;
      }
      const d = t.dataset;
      if (d.stage != null) return setStage(+d.stage);
      if (d.card) return setCard(d.card);
      if (d.tab) return setTab(d.tab);
      if (d.pos) return setPosition(d.pos);
      if (d.open) return d.open === 'modalDebrief' ? openDebrief() : openModal(d.open);
      if (d.close != null) return closeModals();
      if (d.inject != null) return fireInject(+d.inject);
      if (d.prompt) {
        S.revealed.has(d.prompt) ? S.revealed.delete(d.prompt) : S.revealed.add(d.prompt);
        t.classList.toggle('open');
        return;
      }
      if (d.act) {
        const row = t.closest('[data-row]');
        if (row) return reserveRowAction(+row.dataset.row, d.act);
      }
    });

    $('btnEditReserve').onclick = openReserveEditor;
    $('btnTimerMode').onclick = () => setTimerMode(S.timer.total === 45 ? 120 : 45);
    $('btnTimerStart').onclick = toggleTimer;
    $('btnTimerReset').onclick = resetTimer;
    $('btnDismissInject').onclick = () => show($('injectBanner'), false);
    $('btnDropCad').onclick = dropNextCad;
    $('btnCadExpand').onclick = () => {
      const big = $('mdtView').classList.toggle('cad-big');
      $('btnCadExpand').textContent = big ? 'Shrink' : 'Expand';
    };
    $('btnPrev').onclick = () => setStage(S.stage - 1);
    $('btnNext').onclick = () => setStage(S.stage + 1);
    $('btnCue').onclick = () => { S.cueOpen = !S.cueOpen; renderPhotoStage(); };
    $('btnHidePanel').onclick = () => togglePanel(false);
    $('btnShowPanel').onclick = () => togglePanel(true);
    $('btnResetDrill').onclick = () => resetDrill(false);

    // Debrief checkboxes
    $('debriefCols').addEventListener('change', e => {
      const id = e.target.dataset.db;
      if (!id) return;
      e.target.checked ? S.debrief.add(id) : S.debrief.delete(id);
    });

    // Photos (file pickers + drag and drop)
    $('phInput').onchange = e => usePhotoFile(STAGES[S.stage].key, e.target.files[0]);
    $('aerialInput').onchange = e => usePhotoFile('aerial', e.target.files[0]);
    const pv = $('photoView');
    pv.addEventListener('dragover', e => { e.preventDefault(); show($('dropOverlay'), true); });
    pv.addEventListener('dragleave', e => { if (e.target === $('dropOverlay')) show($('dropOverlay'), false); });
    pv.addEventListener('drop', e => {
      e.preventDefault(); show($('dropOverlay'), false);
      usePhotoFile(STAGES[S.stage].key, e.dataTransfer.files[0]);
    });

    // Reserve editor
    $('reserveRows').addEventListener('change', e => {
      const row = e.target.closest('[data-row]'); const f = e.target.dataset.field;
      if (!row || !f) return;
      const u = S.reserve[+row.dataset.row];
      u[f] = e.target.value.trim() || u[f];
      if (f === 'role') u.tanker = /tanker|tender/i.test(u.role);
      reserveChanged();
    });
    $('resAddPick').onchange = e => {
      const v = e.target.value;
      if (!v) return;
      if (v === 'new') {
        S.reserve.push(normUnit(['NEW', 'Engine', '10:00']));
      } else {
        const u = S.sc.runCards.standard.find(x => 'std:' + x.unit === v);
        if (u) S.reserve.push({ ...clone(u), firstDue: false });
      }
      reserveChanged();
      const inputs = $('reserveRows').querySelectorAll('input[data-field="unit"]');
      if (v === 'new' && inputs.length) { inputs[inputs.length - 1].focus(); inputs[inputs.length - 1].select(); }
    };
    $('btnResFromStd').onclick = () => { S.reserve = clone(S.sc.runCards.standard); reserveChanged(); toast('Copied the standard card. Tap a status to mark units out of service.'); };
    $('btnResDefault').onclick = () => {
      S.reserve = clone(S.sc.runCards.reserve);
      try { store.del(LS.reserve(S.sc.incident)); } catch (e) { /* ignore */ }
      renderReserveEditor(); if (S.card === 'reserve') renderUnits();
      $('resSavedNote').textContent = 'Back to the scenario default.';
    };
    $('btnResSort').onclick = () => {
      S.reserve.sort((a, b) => {
        const ao = a.status.toUpperCase() === 'OOS', bo = b.status.toUpperCase() === 'OOS';
        return ao - bo || etaToMin(a.eta) - etaToMin(b.eta);
      });
      reserveChanged();
    };
    $('btnResCopy').onclick = async () => {
      const txt = reserveCopyText();
      try { await navigator.clipboard.writeText(txt); toast('Copied. Paste it over the reserve: [...] block in scenario.js.'); }
      catch (e) { window.prompt('Copy this into scenario.js:', txt); }
    };
    $('btnResUse').onclick = () => { setCard('reserve'); closeModals(); };

    // Keyboard
    document.addEventListener('keydown', e => {
      const tag = (document.activeElement.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') {
        if (e.key === 'Escape') document.activeElement.blur();
        return;
      }
      const posKeys = Object.keys(S.positions);
      switch (e.key) {
        case 'Escape': closeModals(); break;
        case 'ArrowRight': e.preventDefault(); setStage(S.stage + 1); break;
        case 'ArrowLeft': e.preventDefault(); setStage(S.stage - 1); break;
        case ' ': e.preventDefault(); toggleTimer(); break;
        case 'p': case 'P': togglePanel(); break;
        case 'a': case 'A': setPosition('all'); break;
        default:
          if (/^[1-9]$/.test(e.key) && posKeys[+e.key - 1]) setPosition(posKeys[+e.key - 1]);
      }
    });
  }
})();
