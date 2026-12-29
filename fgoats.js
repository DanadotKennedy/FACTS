/* =========================================================================
   fGOATS engine: (fire)Ground Operations And Tactics Simulator.
   No scenario content lives here. The script comes from
   departments/<dept>/<incident>/tactics.js, and the address and run card
   from scenario.js in the same folder (shared with FACTS).

   Two windows on one computer:
     crew    what everyone sees (projector or screen share)
     master  the Scenario Master's controls. It holds the state; the crew
             window only draws what it is sent (postMessage, no server).
   Either window can open the other.
   ========================================================================= */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const show = (el, on) => el.classList.toggle('hidden', !on);
  const fmt = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const parse = t => { const m = /^\s*(\d{1,3}):(\d{1,2})\s*$/.exec(t); return m ? +m[1] * 60 + +m[2] : /^\s*\d+\s*$/.test(t) ? +t * 60 : null; };
  const attempt = f => { try { return f(); } catch (e) { return null; } };
  const keep = (box, k, v) => attempt(() => window[box].setItem(k, JSON.stringify(v)));
  const recall = (box, k) => attempt(() => JSON.parse(window[box].getItem(k)));

  let depts = [], pending = {}, dept = '', inc = '', base = '';
  let sc = null, T = null, role = 'crew', peer = null, peerSeen = 0;
  let G = null;          // the game: everything the crew window needs, plus the log
  let past = [];         // earlier games, for Undo
  let setup = null;      // the Scenario Master's choices made ahead of time

  window.FACTS = {
    departments(l) { depts = l; }, department(d) { pending.dept = d; },
    scenario(s) { pending.sc = s; }, tactics(t) { pending.t = t; }
  };

  function load(src) {
    return new Promise((ok, no) => {
      const el = document.createElement('script');
      el.src = src; el.onload = ok; el.onerror = () => no(new Error('Could not load ' + src));
      document.body.appendChild(el);
    });
  }
  function toast(m) { $('toast').textContent = m; show($('toast'), true); clearTimeout(toast.t); toast.t = setTimeout(() => show($('toast'), false), 4200); }

  // ---------------------------------------------------------------------
  // Startup
  // ---------------------------------------------------------------------
  // view: 'master' opens straight on the controls (default: ?view= in the link)
  async function start(view) {
    const qs = new URLSearchParams(location.search);
    try {
      for (const d of depts) {
        if (qs.get('dept') && qs.get('dept') !== d.id) continue;
        await load('departments/' + d.id + '/department.js');
        const hit = pending.dept.scenarios.find(s => s.tactics && (!qs.get('inc') || s.incident === qs.get('inc')));
        if (hit) { dept = d.id; inc = hit.incident; break; }
      }
      if (!inc) throw new Error('That scenario has no fGOATS script yet.');
      base = 'departments/' + dept + '/' + inc + '/';
      await load(base + 'scenario.js');
      await load(base + 'tactics.js');
      sc = pending.sc; T = pending.t;
    } catch (e) { console.error(e); toast(e.message); return; }
    setup = Object.assign({ stage: T.start.stage, angle: T.start.angle, ev: {} }, recall('localStorage', key('setup')) || {});
    if (!T.stages[setup.stage]) setup.stage = T.start.stage;
    if (!angle(setup.angle)) setup.angle = T.start.angle;
    bind();
    if (window.opener) peer = window.opener;
    addEventListener('message', onMessage);
    enter((view || qs.get('view')) === 'master' ? 'master' : 'crew');
    setInterval(beat, 500);
  }
  const key = k => 'fgoats.' + k + '.' + dept + '.' + inc;
  const angle = id => T.angles.find(a => a.id === id);

  function enter(r) {
    role = r;
    document.title = (r === 'master' ? 'Scenario Master' : 'Crew screen') + ' · fGOATS';
    show($('crewView'), r === 'crew'); show($('masterView'), r === 'master');
    if (r === 'master') {
      G = recall('sessionStorage', key('game')) || fresh();
      past = [];
      $('mAddr').textContent = sc.address.street;
      $('lnkFacts').href = 'index.html?dept=' + encodeURIComponent(dept) + '&inc=' + encodeURIComponent(inc);
      renderUnits(); renderSetup(); $('mSetup').open = !G.log.length && !G.live;
      changed();
    } else { G = null; draw($('crewScreen'), null); }
    beat();
  }

  // ---------------------------------------------------------------------
  // The game
  // ---------------------------------------------------------------------
  // since = wall clock when the timer was last started; ran = seconds before that
  const fresh = () => ({ stage: setup.stage, angle: setup.angle, live: false, since: 0, ran: 0, blank: false, debrief: false, ask: null, radio: [], log: [], done: [] });
  const clock = g => g.ran + (g.since ? Math.max(0, (Date.now() - g.since) / 1000) : 0);
  const copy = g => JSON.parse(JSON.stringify(g));
  const save = () => { past.push(Object.assign(copy(G), { at: clock(G) })); if (past.length > 60) past.shift(); };
  const mode = e => setup.ev[e.id] || { how: e.auto ? 'auto' : 'tap', at: e.auto || 120 };
  const possible = e => e.to ? !!e.to[G.stage] : !e.in || e.in.includes(G.stage);
  const note = (text, at) => G.log.push({ t: Math.floor(at == null ? clock(G) : at), text });

  function fire(e, byClock) {
    save();
    const at = byClock ? mode(e).at : clock(G);
    note(e.label + (byClock ? ' (by itself)' : ''), at);
    if (e.say) G.radio = G.radio.concat({ t: Math.floor(at), text: e.say }).slice(-2);
    if (e.to) { G.stage = e.to[G.stage]; G.ask = null; }
    if (e.cut && !byClock) G.angle = e.cut;
    G.done.push(e.id);
    G.debrief = false; G.blank = false;
    if (!G.live) run();
    changed();
  }
  function run() {
    if (G.since) { G.ran = clock(G); G.since = 0; }
    else { G.since = Date.now(); G.live = true; $('mSetup').open = false; }
  }
  // Timed events. One that no longer fits (the fire is already out) is skipped.
  function timed() {
    if (!G.since) return;
    const now = clock(G);
    T.events.filter(e => mode(e).how === 'auto' && !G.done.includes(e.id) && now >= mode(e).at)
      .sort((a, b) => mode(a).at - mode(b).at)
      .forEach(e => {
        if (possible(e)) fire(e, true);
        else { G.done.push(e.id); note('Skipped: ' + e.label, mode(e).at); changed(); }
      });
  }

  // ---------------------------------------------------------------------
  // Keeping the two windows together
  // ---------------------------------------------------------------------
  const strict = () => location.protocol !== 'file:' && window.origin !== 'null';
  function post(m) {
    if (!peer || peer.closed) return;
    attempt(() => peer.postMessage(Object.assign({ fgoats: 1, inc, role }, m), strict() ? location.origin : '*'));
  }
  function onMessage(e) {
    const m = e.data;
    if (!m || m.fgoats !== 1 || m.inc !== inc || m.role === role) return;
    if (strict() && e.origin !== location.origin) return;
    peer = e.source; peerSeen = Date.now();
    if (role === 'crew' && m.game && T.stages[m.game.stage] && angle(m.game.angle)) { G = m.game; draw($('crewScreen'), G); show($('crewLauncher'), false); }
    if (role === 'master') { timed(); tickMaster(); post({ game: G }); }
  }
  function beat() {
    if (!T) return;
    if (role === 'master') { timed(); tickMaster(); post({ game: G }); }
    else {
      post({});
      if (G) tick($('crewScreen'), G);
      show($('crewLauncher'), !peerSeen || Date.now() - peerSeen > 70000);
    }
  }
  function changed() {
    keep('sessionStorage', key('game'), G);
    renderMaster(); post({ game: G });
  }
  function openOther(view) {
    const u = new URL(location.href);
    u.searchParams.set('dept', dept); u.searchParams.set('inc', inc); u.searchParams.set('view', view);
    const w = attempt(() => window.open(u.href, 'fgoats-' + view, 'width=1280,height=820'));
    if (w) peer = w;
    else toast('This browser blocked the second window. Allow pop-ups for this page, or use one screen.');
    return w;
  }

  // ---------------------------------------------------------------------
  // The picture. Same drawing code for the crew window and the preview.
  // ---------------------------------------------------------------------
  // Follow "same picture as" links in tactics.js
  function look(a, stage) {
    let l = a.looks[stage], hops = 0;
    while (typeof l === 'string' && hops++ < 9) { stage = l; l = a.looks[stage]; }
    return { stage, look: l };
  }
  function draw(box, g) {
    const at = g && !g.debrief && !g.blank && g.live;
    const sig = JSON.stringify(g ? [g.stage, g.angle, g.live, g.blank, g.debrief, g.ask, g.radio, g.debrief && g.log] : 0);
    if (box._sig === sig) return tick(box, g);
    box._sig = sig;
    if (!g || !g.live) {
      box.innerHTML = `<div class="scr-card"><h1>${esc(sc.address.street)}</h1><p>${esc(sc.title)}</p><p>${g ? 'Stand by.' : ''}</p></div>`;
    } else if (g.debrief) {
      box.innerHTML = `<div class="scr-card"><div class="scr-debrief"><div><h2>How it went</h2><ol>${g.log.filter(l => !/^Skipped/.test(l.text)).slice(-12).map(l =>
        `<li><span class="mono">${fmt(l.t)}</span>${esc(l.text)}</li>`).join('')}</ol></div><div><h2>Talk it over</h2><ul>${T.debrief.map(q => `<li>${esc(q)}</li>`).join('')}</ul></div></div></div>`;
    } else if (g.blank) box.innerHTML = '';
    if (!at) return;
    const a = angle(g.angle), l = look(a, g.stage), photo = a.photos && a.photos[l.stage];
    const drawn = !photo && !(a.scene === 'photo' && !Object.keys(l.look || {}).length);
    box.innerHTML = window.FGOATS_SCENES.render(a, l.look, base, photo && base + photo) +
      `<div class="scr-top"><div class="scr-tag">${esc(a.label)}<small>${esc(a.sub)}</small></div>
       <div class="scr-tag mono right" data-clock></div></div>
       ${drawn ? '<div class="scr-ph">Placeholder picture</div>' : ''}
       ${g.ask ? `<div class="scr-ask"><small>${esc(g.ask)}</small>${esc(T.stages[g.stage].ask[g.ask])}</div>` : ''}
       <div class="scr-radio" aria-live="polite">${g.radio.map(r => `<div>${esc(r.text)}</div>`).join('')}</div>`;
    tick(box, g);
  }
  function tick(box, g) { const c = box.querySelector('[data-clock]'); if (c && g) c.textContent = fmt(clock(g)); }

  // ---------------------------------------------------------------------
  // Scenario Master screen
  // ---------------------------------------------------------------------
  function tickMaster() {
    tick($('mPreview'), G);
    $('mClock').textContent = fmt(clock(G));
    const on = Date.now() - peerSeen < 70000 && peer && !peer.closed;
    $('mLink').textContent = on ? 'Crew window connected' : 'One screen (no crew window)';
    $('mLink').classList.toggle('on', !!on);
    show($('btnOpenCrew'), !on);
  }
  function renderMaster() {
    draw($('mPreview'), G); tickMaster();
    $('btnRun').textContent = G.since ? 'Pause' : G.live ? 'Resume' : 'Start';
    $('btnRun').classList.toggle('running', !!G.since);
    $('btnUndo').disabled = !past.length;
    $('btnBlank').classList.toggle('on', G.blank);
    $('btnDebrief').classList.toggle('on', G.debrief);
    $('mAngles').innerHTML = T.angles.map(a => `<button data-angle="${esc(a.id)}" class="${a.id === G.angle ? 'on' : ''}">${esc(a.label)}<small>${esc(a.sub)}</small></button>`).join('');
    const st = T.stages[G.stage];
    $('mStage').innerHTML = `<h2 class="${esc(st.tone)}">${esc(st.label)}</h2><p>${esc(st.note)}</p>
      <div class="m-ask"><div class="m-cap">Tap a question to put it on the crew's screen</div>${Object.keys(st.ask).map(k =>
        `<button data-ask="${esc(k)}" class="${G.ask === k ? 'on' : ''}"><b>${esc(k)}</b>${esc(st.ask[k])}</button>`).join('')}</div>`;
    renderEvents();
    $('mLog').innerHTML = G.log.map(l => `<li><span class="mono">${fmt(l.t)}</span>${esc(l.text)}</li>`).join('') || '<li class="dim">Nothing yet.</li>';
  }
  function renderEvents() {
    const groups = [['crew', 'The crew does this'], ['fire', 'The fire does this'], ['curve', 'Curveballs (radio only)']];
    $('mEvents').innerHTML = groups.map(([g, title]) => {
      const list = T.events.filter(e => e.group === g && mode(e).how !== 'off' && possible(e));
      return `<div class="m-group"><h3>${title}</h3><div class="m-evs">${list.map(e => {
        const to = e.to && T.stages[e.to[G.stage]], m = mode(e);
        const waiting = m.how === 'auto' && !G.done.includes(e.id);
        return `<button class="m-ev ${G.done.includes(e.id) ? 'used' : ''}" data-ev="${esc(e.id)}"><b>${esc(e.label)}</b>` +
          (to ? `<span class="leads ${to.tone === 'good' ? 'good' : ''}">Goes to: ${esc(to.label)}${e.cut ? ', shows ' + esc(angle(e.cut).label) : ''}</span>` : '') +
          (waiting ? `<span>By itself at ${fmt(m.at)}</span>` : '') + (e.note ? `<span>${esc(e.note)}</span>` : '') + '</button>';
      }).join('') || '<p class="m-none">Nothing fits right now.</p>'}</div></div>`;
    }).join('');
  }
  function renderSetup() {
    const opts = (list, cur) => list.map(([v, t]) => `<option value="${esc(v)}" ${v === cur ? 'selected' : ''}>${esc(t)}</option>`).join('');
    $('mSetupBody').innerHTML = `<p>Pick what you'll use. Off hides a button. "By itself" runs it on the clock, and it's skipped if it no longer fits. Saved on this computer.</p>
      <div class="m-pick"><label>Fire starts at<select data-start="stage">${opts(Object.keys(T.stages).map(k => [k, T.stages[k].label]), setup.stage)}</select></label>
      <label>First view<select data-start="angle">${opts(T.angles.map(a => [a.id, a.label]), setup.angle)}</select></label></div>` +
      T.events.map(e => { const m = mode(e); return `<div class="m-row"><span>${esc(e.label)}</span>
        <select data-how="${esc(e.id)}" aria-label="When: ${esc(e.label)}">${opts([['tap', 'I tap it'], ['auto', 'By itself'], ['off', 'Off']], m.how)}</select>
        <input data-at="${esc(e.id)}" class="mono ${m.how === 'auto' ? '' : 'hidden'}" value="${fmt(m.at)}" aria-label="Time: ${esc(e.label)}" /></div>`; }).join('');
  }
  function renderUnits() {
    const card = recall('localStorage', 'facts.reserve.' + dept + '.' + inc);
    const row = u => Array.isArray(u) ? [u[0], u[1], u[2], u[3]] : [u.unit, u.role, u.eta, u.status];
    const list = l => l.map(row).map(u => `<div><b>${esc(u[0])}</b> ${esc(u[1])} <span class="dim mono">${esc(u[3] === 'OOS' ? 'OOS' : u[2])}</span></div>`).join('');
    const added = (sc.callChanges || []).flatMap(c => c.addUnits || []);
    $('mUnits').innerHTML = list(sc.runCards.standard) + list(added) + (card ? '<div class="dim">Your saved reserve card:</div>' + list(card) : '');
  }

  // ---------------------------------------------------------------------
  // Taps
  // ---------------------------------------------------------------------
  function bind() {
    $('btnOpenMaster').onclick = () => openOther('master');
    $('btnOneScreen').onclick = () => enter('master');
    $('btnOpenCrew').onclick = () => openOther('crew');
    $('btnRun').onclick = () => { const first = !G.live; if (first) save(); run(); if (first) note('Started: ' + T.stages[G.stage].label); changed(); };
    $('btnUndo').onclick = () => {
      if (!past.length) return;
      // Undo what was shown, but never turn the clock back
      // (except after Reset, where the old run comes back paused where it was)
      const was = past.pop(), back = !G.live && was.live;
      const ran = back ? was.at : clock(G), since = G.since ? Date.now() : 0;
      delete was.at;
      G = Object.assign(was, was.live ? { ran, since } : { ran: 0, since: 0 });
      // a timed event that was just undone must not fire again on the next tick
      T.events.forEach(e => { if (mode(e).how === 'auto' && mode(e).at <= ran && G.live && !G.done.includes(e.id)) G.done.push(e.id); });
      changed();
    };
    $('btnBlank').onclick = () => { save(); G.blank = !G.blank; G.debrief = false; changed(); };
    $('btnDebrief').onclick = () => {
      save(); G.debrief = !G.debrief; G.blank = false;
      if (G.debrief) { G.live = true; if (G.since) run(); }
      changed();
    };
    $('btnReset').onclick = () => { save(); G = fresh(); $('mSetup').open = true; changed(); toast('Reset. Undo brings the last run back.'); };
    $('masterView').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.angle) { save(); G.angle = b.dataset.angle; G.blank = G.debrief = false; changed(); }
      if (b.dataset.ask) { save(); G.ask = G.ask === b.dataset.ask ? null : b.dataset.ask; G.blank = G.debrief = false; changed(); }
      if (b.dataset.ev) { const ev = T.events.find(x => x.id === b.dataset.ev); if (possible(ev)) fire(ev); }
    });
    $('mSetupBody').addEventListener('change', e => {
      const d = e.target.dataset, v = e.target.value;
      if (d.start) { setup[d.start] = v; if (!G.live) G[d.start] = v; }
      if (d.how) { const ev = T.events.find(x => x.id === d.how); setup.ev[d.how] = { how: v, at: mode(ev).at }; }
      if (d.at) { const ev = T.events.find(x => x.id === d.at), t = parse(v); if (t == null) toast('Use minutes:seconds, like 2:30'); else setup.ev[d.at] = { how: 'auto', at: t }; }
      keep('localStorage', key('setup'), setup);
      renderSetup(); changed();
    });
  }

  window.FGOATS = { start };
})();
