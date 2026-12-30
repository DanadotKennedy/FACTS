/* =========================================================================
   FACTS engine. No scenario content lives in this file.
   Department-agnostic: department name, scenario list and scenarios all
   come from the department's own folder ("pack").
   Data comes from: data/positions.js, departments/index.js,
   departments/<dept>/department.js,
   departments/<dept>/<incident>/scenario.js  (+ photos in the same folder)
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
    lastInc: 'facts.lastIncident',     // "dept/incident" (older: just incident)
    position: 'facts.position',
    timerMode: 'facts.timerMode',
    reserve: (dept, inc) => 'facts.reserve.' + dept + '.' + inc,
    reserveOld: inc => 'facts.reserve.' + inc      // before departments existed
  };
  const DEPT_ROOT = 'departments/';

  // ---------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------
  const S = {
    positions: {},
    deptList: [],           // from departments/index.js
    depts: {},              // id -> department.js contents (+ id)
    dept: null,             // current department
    showDrafts: false,      // ?drafts in the URL
    sc: null,               // current scenario
    stage: 0,
    card: 'standard',
    reserve: [],
    tab: 'units',
    position: store.get(LS.position) || 'all',
    revealed: new Set(),
    photos: {},             // slot -> url that loaded (or blob url)
    cadShown: new Set(),
    fired: new Map(),       // call change index -> seconds when fired
    cancelLog: new Map(),   // call change index -> units it cancelled
    addLog: new Map(),      // call change index -> units it actually added
    added: [],              // units added by upgrades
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
      tanker: u.tanker != null ? !!u.tanker : /tanker|tender/i.test(role),
      // enroute: seconds after dispatch the unit goes enroute,
      // or false = waits for the instructor. Left out = automatic default.
      ...(u.enroute != null ? { enroute: u.enroute } : {}),
      ...(u.chance != null ? { chance: u.chance } : {}),
      // by: seconds after dispatch the unit goes enroute at the latest,
      // even if the chance roll left it unstaffed or its time is later
      ...(u.by != null ? { by: u.by } : {})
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
    const base = scenarioBase();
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
  const deptBase = id => DEPT_ROOT + id + '/';
  const scenarioBase = () => deptBase(S.dept.id) + S.sc.incident + '/';

  // ---------------------------------------------------------------------
  // Public data hooks (called by the data files)
  // ---------------------------------------------------------------------
  const FACTS = window.FACTS = {
    positions(p) { S.positions = p; },
    departments(list) { S.deptList = list; },
    department(d) { FACTS._pendingDept = d; },
    scenario(sc) { FACTS._pending = sc; },
    start
  };

  // ---------------------------------------------------------------------
  // Startup
  // ---------------------------------------------------------------------
  async function start() {
    buildStaticUI();
    bindEvents();
    const qs = new URLSearchParams(location.search);
    S.showDrafts = qs.has('drafts');

    // Load every department's list (small files). Each department folder is
    // self-contained, so one can later be locked without touching the engine.
    for (const entry of S.deptList) {
      const id = typeof entry === 'string' ? entry : entry.id;
      try {
        FACTS._pendingDept = null;
        await loadScript(deptBase(id) + 'department.js');
        if (!FACTS._pendingDept) throw new Error('department.js did not call FACTS.department(...)');
        const d = FACTS._pendingDept;
        d.id = id;
        d.name = d.name || (entry && entry.name) || id;
        d.scenarios = d.scenarios || [];
        S.depts[id] = d;
      } catch (e) {
        console.error(e);
        toast('Could not load department "' + id + '"');
      }
    }

    // Which scenario to open: ?dept=&inc=, an old ?inc= link, the last one, or the first.
    const wantInc = qs.get('inc');
    const wantDept = qs.get('dept');
    const last = (store.get(LS.lastInc) || '').split('/');
    let lastPick = last.length === 2 ? findScenario(last[0], last[1]) : findScenario(null, last[0]);
    if (lastPick && !isVisible(lastPick.entry)) lastPick = null;   // don't reopen a draft by itself
    const pick = (wantInc && findScenario(wantDept, wantInc)) || lastPick || firstVisible(wantDept);
    if (!pick) { toast('No scenarios listed in departments/'); return; }
    if (wantInc && !findScenario(wantDept, wantInc)) toast('Scenario ' + wantInc + ' not found');
    openScenario(pick.dept, pick.incident);
  }

  // Find a scenario by incident number (department optional: old links had none).
  function findScenario(deptId, inc) {
    if (!inc) return null;
    const ids = deptId && S.depts[deptId] ? [deptId] : Object.keys(S.depts);
    for (const id of ids) {
      const s = S.depts[id].scenarios.find(x => x.incident === inc);
      if (s) return { dept: id, incident: inc, entry: s };
    }
    return null;
  }
  const isVisible = s => !s.draft || S.showDrafts;
  function firstVisible(deptId) {
    const ids = deptId && S.depts[deptId] ? [deptId] : Object.keys(S.depts);
    for (const id of ids) {
      const s = S.depts[id].scenarios.find(isVisible);
      if (s) return { dept: id, incident: s.incident, entry: s };
    }
    return null;
  }

  // One dropdown. Grouped by department only when there is more than one.
  // Drafts are hidden unless ?drafts is in the URL (or you opened one by link).
  function renderPicker(curDept, curInc) {
    const ids = Object.keys(S.depts);
    const opt = (id, s) => `<option value="${esc(id + '/' + s.incident)}">` +
      `${s.draft ? 'DRAFT · ' : ''}${esc(s.incident)} · ${esc(s.address)}${s.title ? ' · ' + esc(s.title) : ''}</option>`;
    const list = id => S.depts[id].scenarios
      .filter(s => isVisible(s) || (id === curDept && s.incident === curInc))
      .map(s => opt(id, s)).join('');
    $('scenarioPicker').innerHTML = ids.length > 1
      ? ids.map(id => `<optgroup label="${esc(S.depts[id].name)}">${list(id)}</optgroup>`).join('')
      : list(ids[0]);
    $('scenarioPicker').value = curDept + '/' + curInc;
  }

  async function openScenario(deptId, inc) {
    try {
      const dept = S.depts[deptId];
      if (!dept) throw new Error('Unknown department ' + deptId);
      const entry = dept.scenarios.find(x => x.incident === inc) || {};
      FACTS._pending = null;
      await loadScript(deptBase(deptId) + inc + '/scenario.js');
      if (!FACTS._pending) throw new Error('scenario.js did not call FACTS.scenario(...)');
      const sc = FACTS._pending;
      sc.incident = sc.incident || inc;
      sc.department = sc.department || dept.name;
      sc.draft = !!entry.draft;
      sc.tactics = !!entry.tactics;
      sc.runCards = sc.runCards || {};
      sc.runCards.standard = (sc.runCards.standard || []).map(normUnit);
      sc.runCards.reserve = (sc.runCards.reserve || sc.runCards.standard).map(normUnit);
      S.dept = dept;
      S.sc = sc;
      store.set(LS.lastInc, deptId + '/' + inc);
      renderPicker(deptId, inc);
      try {
        const url = new URL(location.href);
        url.searchParams.set('dept', deptId);
        url.searchParams.set('inc', inc);
        history.replaceState(null, '', url);
      } catch (e) { /* not allowed in some embedded viewers */ }
      Object.values(S.photos).forEach(u => u && u.startsWith('blob:') && URL.revokeObjectURL(u));
      S.photos = {};
      S.reserve = loadReserve();
      resetDrill(true);
      renderScenario();
      if (sc.draft) toast('DRAFT scenario: not in the dropdown yet');
    } catch (e) {
      console.error(e);
      toast(e.message);
    }
  }

  function loadReserve() {
    try {
      const saved = store.get(LS.reserve(S.dept.id, S.sc.incident)) ||
                    store.get(LS.reserveOld(S.sc.incident));
      if (saved) return JSON.parse(saved).map(normUnit);
    } catch (e) { /* ignore */ }
    return clone(S.sc.runCards.reserve);
  }
  function saveReserve() {
    try { store.set(LS.reserve(S.dept.id, S.sc.incident), JSON.stringify(S.reserve)); } catch (e) { /* ignore */ }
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
    show($('lnkGoats'), sc.tactics);
    $('lnkGoats').href = 'fgoats.html?dept=' + encodeURIComponent(S.dept.id) + '&inc=' + encodeURIComponent(sc.incident);
    renderCallType();
    renderDay();
    $('mdtDispatched').textContent = 'Dispatched: ' + (d.time || '') + (d.distance ? ' • ' + d.distance : '');
    $('mdtSector').textContent = sc.department || '';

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
    $('aerialFile').textContent = scenarioBase() + expectedName('aerial');
    $('aerialNotes').innerHTML = (sc.aerial || []).map(n =>
      `<div class="card"><div class="card-head cyan-t">${esc(n[0])}</div><p>${esc(n[1])}</p></div>`).join('');
    loadAerial();

    // 360
    const t = sc.threeSixty || {};
    const sides = { A: 'Alpha (front)', B: 'Bravo', C: 'Charlie (rear)', D: 'Delta' };
    $('threeSixtyBody').innerHTML = `<div class="sides">${Object.keys(sides).map(k =>
      `<div class="card"><div class="card-head green-t">Side ${k}: ${sides[k]}</div><p>${esc(t[k] || 'Nothing reported.')}</p></div>`).join('')}</div>`;

    // Injects
    renderInjects();
    const mn = sc.masterNotes || [];
    show($('masterNotes'), mn.length > 0);
    $('masterNotesBody').innerHTML = '<ul>' + mn.map(n => `<li>${esc(n)}</li>`).join('') + '</ul>';
    const dr = sc.debriefNotes;
    show($('debriefRef'), !!dr);
    if (dr) $('debriefRef').innerHTML = `<summary>${esc(dr.title || 'Reference answer')}</summary><ul>${(dr.items || []).map(n => `<li>${esc(n)}</li>`).join('')}</ul>`;

    renderUnits();
    renderCad();
    renderDebrief();
    setStage(0);
  }

  // ---------------------------------------------------------------------
  // Units / run cards
  // ---------------------------------------------------------------------
  const activeCard = () => {
    const base = S.card === 'standard' ? S.sc.runCards.standard : S.reserve;
    const have = new Set(base.map(u => u.unit));
    return base.concat((S.added || []).filter(u => !have.has(u.unit)));
  };

  function renderUnits() {
    const list = activeCard();
    $('unitCount').textContent = list.length;
    const fd = list.find(u => u.firstDue && u.status.toUpperCase() !== 'OOS') || list[0];
    $('mdtUnit').textContent = fd ? fd.unit : '';
    show($('mdtReserveFlag'), S.card === 'reserve');
    if (!S.live) S.live = {};
    list.forEach(u => { if (!S.live[u.unit]) S.live[u.unit] = newLive(u); });
    const LABEL = { dispatched: 'Dispatched', enroute: 'Enroute', onscene: 'On scene', oos: 'OOS', cancelled: 'Cancelled' };
    const COLOR = { dispatched: 'gray', enroute: 'cyan', onscene: 'green', oos: 'red', cancelled: 'gray' };
    $('unitsGrid').innerHTML = list.map(u => {
      const st = unitState(u);
      const cls = [st.s === 'oos' ? 'oos' : u.firstDue ? 'first' : u.tanker ? 'tanker' : '',
                   st.s === 'onscene' ? 'arrived' : '', st.s === 'cancelled' ? 'cancelled' : ''].join(' ');
      const eta = st.s === 'enroute' ? (st.left == null ? '--:--' : fmt(st.left))
                : st.s === 'dispatched' ? (st.eta == null ? '--:--' : fmt(st.eta))
                : st.s === 'onscene' ? '00:00' : '--:--';
      return `<button class="unit ${cls}" data-unit="${esc(u.unit)}" title="Tap to change this unit's status">
        <span class="u-name">${u.firstDue ? '★ ' : ''}${esc(u.unit)}</span>
        <span class="u-role">${esc(u.role)}</span>
        ${st.delayed ? '<span class="u-flag">Delayed</span>' : ''}
        <span class="u-eta mono ${st.s === 'dispatched' ? 'dim' : ''}">ETA ${eta}</span>
        <span class="u-status ${COLOR[st.s]}">${LABEL[st.s]}</span>
      </button>`;
    }).join('');
    if (fd) {
      const fs = unitState(fd).s;
      $('mdtStatus').textContent = 'Status: ' + ({ dispatched: 'Dispatched', enroute: 'Enroute', onscene: 'On scene', oos: 'OOS' })[fs];
      $('mdtStatus').className = 'pill ' + (fs === 'onscene' ? 'green' : 'cyan');
    }
    const nx = nextArrival();
    $('hudNext').textContent = nx ? 'Next in: ' + nx.u.unit + ' ' + fmt(nx.left) : '';
    document.querySelectorAll('#cardNav [data-card]').forEach(b =>
      b.classList.toggle('on', b.dataset.card === S.card));
    const hc = $('hudCard');
    hc.textContent = S.card === 'standard' ? 'Standard card' : 'Reserve card';
    hc.className = 'pill ' + (S.card === 'standard' ? 'blue' : 'amber');
  }

  function setCard(mode) { S.card = mode; initLive(); renderUnits(); }

  // ---------------------------------------------------------------------
  // Live unit status on the drill clock
  //   Dispatched -> Enroute (at its enroute time) -> On scene (ETA reaches 0)
  // ---------------------------------------------------------------------
  const isOOS = u => (u.status || '').toUpperCase() === 'OOS';
  const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

  function defaultEnroute(u) {
    const base = u._base || 0;                         // upgrade units: from the upgrade
    if (isOOS(u)) return null;
    if (u.enroute === false) return null;              // instructor marks it
    if (typeof u.enroute === 'number') return base + u.enroute;
    if (Array.isArray(u.enroute)) {                    // [min, max]: random each run
      const [a, b] = u.enroute;
      return base + a + Math.floor(Math.random() * (b - a + 1));
    }
    if (u.firstDue) return base;                       // that's us
    if (u.tanker) return null;                         // tankers: not reliable
    return base + 15 + (hash(u.unit) % 76);            // 15–90 s after dispatch
  }

  // chance: 0.5 = coin flip whether the unit is staffed and responds at all
  // this run. If not, it sits at Dispatched until the Scenario Master taps it.
  function newLive(u) {
    let start = defaultEnroute(u);
    if (typeof u.chance === 'number' && Math.random() >= u.chance) start = null;
    if (typeof u.by === 'number' && !isOOS(u)) {
      const latest = (u._base || 0) + u.by;
      start = start == null ? latest : Math.min(start, latest);
    }
    return { start, delay: 0, forced: null };
  }

  function initLive() {
    S.live = {};
    activeCard().forEach(u => { S.live[u.unit] = newLive(u); });
  }

  function unitState(u) {
    const L = S.live[u.unit] || { start: null, delay: 0, forced: null };
    const t = S.timer.elapsed;
    if (L.forced === 'oos' || (isOOS(u) && L.forced == null)) return { s: 'oos' };
    if (L.forced === 'onscene') return { s: 'onscene' };
    if (L.forced === 'cancelled') return { s: 'cancelled' };
    const travel = etaToMin(u.eta) === 999 ? null : Math.round(etaToMin(u.eta) * 60);
    const total = travel == null ? null : travel + L.delay;
    if (L.start == null || t < L.start) return { s: 'dispatched', eta: total, delayed: L.delay > 0, manual: L.start == null };
    if (total == null) return { s: 'enroute', left: null, delayed: L.delay > 0 };
    const left = L.start + total - t;
    return left <= 0 ? { s: 'onscene' } : { s: 'enroute', left, delayed: L.delay > 0 };
  }

  function unitAction(name, act) {
    const L = S.live[name];
    if (!L) return;
    const t = S.timer.elapsed;
    const st = unitState(activeCard().find(u => u.unit === name));
    switch (act) {
      case 'enroute':
        L.forced = null;
        if (st.s !== 'enroute') L.start = t;
        break;
      case 'delay': L.delay += 120; if (L.forced === 'onscene') L.forced = null; break;
      case 'onscene': L.forced = 'onscene'; break;
      case 'oos': L.forced = 'oos'; break;
      case 'reset': {
        const u = activeCard().find(x => x.unit === name);
        S.live[name] = newLive(u);
        break;
      }
    }
    closeUnitMenu();
    renderUnits();
  }

  function openUnitMenu(name, anchor) {
    const m = $('unitMenu');
    $('unitMenuName').textContent = name;
    m.dataset.unit = name;
    show(m, true);
    const r = anchor.getBoundingClientRect();
    const w = m.offsetWidth, h = m.offsetHeight;
    m.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px';
    m.style.top = (r.bottom + h + 8 < innerHeight ? r.bottom + 4 : r.top - h - 4) + 'px';
  }
  function closeUnitMenu() { show($('unitMenu'), false); }

  function nextArrival() {
    let best = null;
    activeCard().forEach(u => {
      if (u.firstDue) return;
      const st = unitState(u);
      if (st.s === 'enroute' && st.left != null && (!best || st.left < best.left)) best = { u, left: st.left };
    });
    return best;
  }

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
      const opts = [];
      if (u.firstDue) opts.push('firstDue: true');
      if (u.enroute != null) opts.push('enroute: ' + JSON.stringify(u.enroute));
      if (u.chance != null) opts.push('chance: ' + u.chance);
      if (u.by != null) opts.push('by: ' + u.by);
      const extra = opts.length ? ', { ' + opts.join(', ') + ' }' : '';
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
    $('phFile').textContent = scenarioBase() + expectedName(st.key);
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
    show($('aerialImg'), false); show($('aerialPlaceholder'), false); show($('aerialLock'), false);
    if (S.sc.aerialLocked && !S.seen.threeSixty && !S.aerialOpen) { show($('aerialLock'), true); return; }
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
    const items = cad.map((c, i) => ({ ...c, i, sec: c.at || 0, cls: c.at != null ? 'update' : '' }))
      .filter(c => c.at == null || S.cadShown.has(c.i));
    changes().forEach((c, i) => {
      if (!S.fired || !S.fired.has(i)) return;
      const t = S.fired.get(i);
      const add = S.addLog.get(i) || [];
      const can = S.cancelLog.get(i) || [];
      items.push({ sec: t, cls: isDown(c) ? 'downgraded' : 'upgraded', time: clockAt(t), from: 'DISPATCH',
        text: (c.cad || (c.callType ? 'Call type changed to ' + c.callType + '.' : c.label + '.')) +
          (add.length ? ' Adding ' + add.join(', ') + '.' : '') + (can.length ? ' Cancel ' + can.join(', ') + '.' : '') });
    });
    // Newest first, by the time shown (falls back to drill seconds)
    items.sort((x, y) => (y.time || '').localeCompare(x.time || '') || y.sec - x.sec || (y.i || 0) - (x.i || 0));
    $('cadList').innerHTML = items.map(c =>
      `<div class="cad-row ${c.cls}"><span class="dim">${esc(c.time || '')}</span><b>${esc(c.from || '')}</b><span>${esc(c.text)}</span></div>`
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
    if (S.sc) $('scNow').textContent = clockAt(t.elapsed);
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
        changes().forEach((c, i) => {
          if (c.at != null && t.elapsed >= c.at && !S.fired.has(i)) fireUpgrade(i);
        });
        updateTimer();
        renderUnits();
      }, 1000);
    }
    updateTimer();
  }
  function resetTimer() {
    const t = S.timer;
    clearInterval(t.id);
    t.running = false; t.left = t.total; t.elapsed = 0;
    updateTimer();
    if (S.sc) renderUnits();
  }

  // ---------------------------------------------------------------------
  // Injects & call changes (dispatch changes the call type, adds or
  // cancels units). Scenario key: callChanges (older files: upgrades).
  // ---------------------------------------------------------------------
  const changes = () => S.sc.callChanges || S.sc.upgrades || [];
  const unitNames = list => (list || []).map(x => (Array.isArray(x) ? x[0] : x.unit));
  const isDown = c => c.kind === 'down' || (!!c.cancel && !(c.addUnits || []).length);

  function renderInjects() {
    const sc = S.sc;
    const ups = changes();
    const upHtml = ups.length ? `<div class="inj-sec">Call type changes (dispatch)</div>` + ups.map((c, i) => {
      const f = S.fired && S.fired.get(i);
      const add = unitNames(c.addUnits);
      const can = c.cancel === 'all' ? 'all units not on scene' : (c.cancel || []).join(', ');
      return `<button class="inject change ${isDown(c) ? 'down' : 'up'} ${f != null ? 'done' : ''}" data-upgrade="${i}" ${f != null ? 'disabled' : ''}>
        <b>${f != null ? '✓ ' : isDown(c) ? '⇩ ' : '⇧ '}${esc(c.label || c.callType)}</b>
        <span>${esc(c.callType || '')}${c.determinant ? ' (' + esc(c.determinant) + ')' : ''}${add.length ? ` • adds ${esc(add.join(', '))}` : ''}${can ? ` • cancels ${esc(can)}` : ''}</span>
        <span class="dim small">${f != null ? 'Fired at ' + fmt(f) : c.at != null ? 'Fires by itself at ' + fmt(c.at) + ', or tap now' : 'Tap to fire'}</span>
      </button>`;
    }).join('') + `<div class="inj-sec">Injects</div>` : '';
    $('injectList').innerHTML = upHtml + ((sc.injects || []).map((inj, i) =>
      `<button class="inject" data-inject="${i}"><b>${i + 1}. ${esc(inj[0])}</b><span>${esc(inj[1])}</span></button>`).join('') ||
      '<div class="dim">No injects in this scenario.</div>');
  }

  function currentCall() {
    const d = S.sc.dispatch || {};
    let call = { callType: d.callType, determinant: d.determinant, alarm: d.alarm || 1,
      address: { ...(S.sc.address || {}), ...(S.sc.startAddress || {}) },
      primaryTac: d.primaryTac, altTac: d.altTac };
    [...(S.fired || new Map()).entries()].sort((x, y) => x[1] - y[1]).forEach(([i]) => {
      const c = changes()[i];
      if (!c) return;
      call = {
        callType: c.callType || call.callType,
        determinant: c.determinant != null ? c.determinant : call.determinant,
        alarm: c.alarm != null ? c.alarm : call.alarm,
        // address: {...} = dispatch updates the location (e.g. vague -> exact)
        address: c.address ? { ...call.address, ...c.address } : call.address,
        primaryTac: c.primaryTac || call.primaryTac,
        altTac: c.altTac || call.altTac
      };
    });
    return call;
  }
  function renderCallType() {
    const c = currentCall();
    $('mdtCallType').textContent = c.callType || 'Incident';
    $('mdtDeterminant').textContent = c.determinant || '';
    show($('mdtDeterminant'), !!c.determinant);
    $('mdtAlarm').textContent = c.alarm;
    // Address and TAC channels (a call change can move or retarget the call)
    const a = c.address;
    $('mdtStreet').textContent = a.street || '';
    $('mdtCity').innerHTML = esc(a.city || '') +
      (a.hydrant === false || a.waterNote ? ` <span class="dim">•</span> <span class="amber-t">${esc(a.waterNote || 'Non-hydranted')}</span>` : '');
    $('mdtCross').textContent = a.cross || '';
    $('mdtBox').textContent = a.box ? 'BOX: ' + a.box : '';
    renderEarthLink(a);
    $('mdtTac1').textContent = c.primaryTac || '';
    $('mdtTac2').textContent = c.altTac || '';
  }

  // Google Earth link (aerial window). Earth's ruler measures stretches.
  // Opens on the address by default. A scenario can aim the camera with
  //   earth: { lat, lon, heading, tilt, range }   (heading 0 = looking north,
  //   tilt 0 = straight down, range = meters from the ground), or give a
  //   full Earth link as earth: 'https://earth.google.com/web/...'.
  // While a call is still on a vague start address, the link waits for
  // dispatch to move it to the real one so it can't give the spot away.
  function earthUrl(a) {
    const e = S.sc.earth;
    if (typeof e === 'string') return e;
    const q = [a.street, a.city].filter(Boolean).join(', ');
    let url = 'https://earth.google.com/web/search/' +
      encodeURIComponent(q).replace(/%20/g, '+').replace(/%2C/g, ',');
    if (e && e.lat != null && e.lon != null) {
      url += `/@${e.lat},${e.lon},0a,${e.range || 250}d,35y,${e.heading || 0}h,${e.tilt != null ? e.tilt : 45}t,0r`;
    }
    return url;
  }
  function renderEarthLink(a) {
    const link = $('lnkEarth'), real = S.sc.address || {};
    const ready = !!real.street && (!S.sc.startAddress || a.street === real.street);
    link.classList.toggle('disabled', !ready);
    if (ready) { link.href = earthUrl(real); link.title = 'Opens Google Earth in a new tab. Use its ruler to measure stretches.'; }
    else { link.removeAttribute('href'); link.title = 'Opens once dispatch has the address.'; }
  }

  // Wall-clock time on the incident: dispatch time + seconds elapsed
  function clockAt(sec) {
    const m = /^(\d+):(\d+)(?::(\d+))?$/.exec((S.sc.dispatch || {}).time || '');
    if (!m) return fmt(sec);
    let s = (+m[1]) * 3600 + (+m[2]) * 60 + (+(m[3] || 0)) + sec;
    s = ((s % 86400) + 86400) % 86400;
    return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(v => String(v).padStart(2, '0')).join(':');
  }

  function fireUpgrade(i) {
    const c = changes()[i];
    if (!c || S.fired.has(i)) return;
    const t = S.timer.elapsed;
    S.fired.set(i, t);
    const onCall = new Set(activeCard().filter(u => !['cancelled'].includes(unitState(u).s)).map(u => u.unit));
    const addedNow = [];
    (c.addUnits || []).forEach(x => {
      const u = normUnit(x);
      if (!onCall.has(u.unit)) addedNow.push(u.unit);
      if (!S.added.some(a => a.unit === u.unit)) S.added.push({ ...u, _base: t, _added: true });
      // Re-dispatching a unit that was cancelled earlier
      if (S.live[u.unit] && S.live[u.unit].forced === 'cancelled') S.live[u.unit] = newLive({ ...u, _base: t });
    });
    // Cancel units: a list of names, or 'all' = everyone not on scene except first due
    const cancelled = [];
    activeCard().forEach(u => {
      const want = c.cancel === 'all' ? !u.firstDue : (c.cancel || []).includes(u.unit);
      if (!want) return;
      const st = unitState(u).s;
      if (st === 'onscene' || st === 'oos') return;
      if (!S.live[u.unit]) S.live[u.unit] = { start: null, delay: 0, forced: null };
      S.live[u.unit].forced = 'cancelled';
      cancelled.push(u.unit);
    });
    S.cancelLog.set(i, cancelled);
    S.addLog.set(i, addedNow);
    renderCallType();
    const strip = $('mdtCallType');
    if (c.callType) { strip.classList.remove('flash'); void strip.offsetWidth; strip.classList.add('flash'); }
    renderCad(); renderUnits(); renderInjects();
    document.querySelector('.inject-tag').textContent = 'Dispatch';
    const add = addedNow;
    $('injectText').textContent = (c.callType ? 'Call changed to ' + c.callType : c.label) +
      (add.length ? ' • ' + add.length + ' more units dispatched' : '') +
      (cancelled.length ? ' • ' + cancelled.length + ' units cancelled' : '');
    show($('injectBanner'), true);
    closeModals();
  }

  function fireInject(i) {
    const inj = (S.sc.injects || [])[i];
    if (!inj) return;
    document.querySelector('.inject-tag').textContent = 'Radio inject';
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
    if (!S.sc.caution) { $('dbCaution').textContent = p ? 'No caution on file (priors checked)' : 'No caution on file'; $('dbCaution').className = ''; }
    $('db360').textContent = S.seen.threeSixty ? 'Requested' : 'Not requested';
    $('db360').className = S.seen.threeSixty ? 'green-t' : 'red-t';
    openModal('modalDebrief');
  }

  // Day of week: from the scenario (dispatch.day), or a random day each run
  // when the scenario doesn't set one (like the tanker coin flip).
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function rollDay() {
    const set = ((S.sc.dispatch || {}).day || '').trim();
    S.day = set || DAYS[Math.floor(Math.random() * 7)];
  }
  function renderDay() {
    const d = S.sc.dispatch || {};
    $('scDay').textContent = S.day.slice(0, 3);
    $('scDay').title = S.day;
    $('scDisp').textContent = d.time ? 'Dispatched ' + S.day + ' ' + d.time : '';
    $('scNow').textContent = clockAt(S.timer.elapsed);
  }

  function resetDrill(silent) {
    S.aerialOpen = false;
    if (S.sc) { rollDay(); renderDay(); }
    S.fired = new Map();
    S.cancelLog = new Map();
    S.addLog = new Map();
    S.added = [];
    resetTimer();
    if (S.sc) { initLive(); renderCallType(); renderInjects(); }
    closeUnitMenu();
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
    if (id === 'modalAerial') loadAerial();
  }
  function closeModals() {
    document.querySelectorAll('.modal').forEach(m => show(m, false));
  }

  // ---------------------------------------------------------------------
  // Events
  // ---------------------------------------------------------------------
  function bindEvents() {
    $('scenarioPicker').addEventListener('change', e => {
      const [d, inc] = e.target.value.split('/');
      openScenario(d, inc);
    });

    document.addEventListener('click', e => {
      const t = e.target.closest('button, [data-close]');
      if (!e.target.closest('#unitMenu')) closeUnitMenu();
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
      if (d.upgrade != null) return fireUpgrade(+d.upgrade);
      if (d.prompt) {
        S.revealed.has(d.prompt) ? S.revealed.delete(d.prompt) : S.revealed.add(d.prompt);
        t.classList.toggle('open');
        return;
      }
      if (d.unit) return openUnitMenu(d.unit, t);
      if (d.uact) return unitAction($('unitMenu').dataset.unit, d.uact);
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
    $('btnAerialReveal').onclick = () => { S.aerialOpen = true; loadAerial(); };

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
      try { store.del(LS.reserve(S.dept.id, S.sc.incident)); store.del(LS.reserveOld(S.sc.incident)); } catch (e) { /* ignore */ }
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
        case 'Escape': closeModals(); closeUnitMenu(); break;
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
