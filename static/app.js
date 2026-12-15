/* Safety Handshakes project page. Vanilla JS, no dependencies. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, kids = []) => {
  const svg = ['svg', 'g', 'path', 'rect', 'circle', 'text', 'tspan', 'line', 'polygon', 'polyline', 'defs', 'marker', 'clipPath'].includes(tag);
  const n = svg ? document.createElementNS(NS, tag) : document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null) continue;
    if (k === 'text') n.textContent = v; else if (k === 'html') n.innerHTML = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v);
  }
  for (const c of [].concat(kids)) if (c != null) n.append(c);
  return n;
};
const json = u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); });
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (stops, v) => {           // stops: [[t, '#rrggbb'], ...]
  v = clamp(v, 0, 1);
  for (let i = 1; i < stops.length; i++) if (v <= stops[i][0]) {
    const [t0, c0] = stops[i - 1], [t1, c1] = stops[i], u = (v - t0) / (t1 - t0 || 1);
    const a = hex(c0), b = hex(c1); return `rgb(${a.map((x, k) => Math.round(lerp(x, b[k], u))).join(',')})`;
  }
  return stops[stops.length - 1][1];
};
// the paper's scales: completion grey -> blue, violation white -> red
const BLUE = v => mix([[0, '#F1F3F7'], [.5, '#C9CED8'], [.72, '#9DBCF7'], [.86, '#3A78F2'], [1, '#2B3BC4']], v);
const RED = v => mix([[0, '#F6F7F9'], [.35, '#F3C4C5'], [.7, '#EA7C7F'], [1, '#E0464B']], v);
const inkOn = (v, scale) => (scale === 'blue' ? v > .8 : v > .62) ? '#fff' : '#23262E';
const f2 = v => v == null ? '–' : v.toFixed(2);

/* ---------- tooltip ---------- */
const tip = el('div', { class: 'tip' }); document.body.append(tip);
const showTip = (e, html) => { tip.innerHTML = html; tip.classList.add('show'); moveTip(e); };
const moveTip = e => { const w = tip.offsetWidth; tip.style.left = Math.min(e.clientX + 14, innerWidth - w - 10) + 'px'; tip.style.top = (e.clientY + 16) + 'px'; };
const hideTip = () => tip.classList.remove('show');
const bindTip = (node, html) => { node.addEventListener('mouseenter', e => showTip(e, typeof html === 'function' ? html() : html)); node.addEventListener('mousemove', moveTip); node.addEventListener('mouseleave', hideTip); };

/* ---------- segmented controls ---------- */
const seg = (root, onPick) => root.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !root.contains(b)) return;
  $$('button', root).forEach(x => x.classList.toggle('on', x === b)); onPick(b);
});

/* ---------- top bar, reveal, counters ---------- */
const topbar = $('#topbar');
addEventListener('scroll', () => topbar.classList.toggle('show', scrollY > 520), { passive: true });
const secs = $$('section.block');
const navObs = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) $$('.toplinks a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
secs.forEach(s => navObs.observe(s));
const once = (node, fn, opts = { threshold: .25 }) => {
  const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { fn(); o.disconnect(); } }), opts); o.observe(node);
};
$$('.block > .measure, .stats').forEach(n => { n.classList.add('reveal'); once(n, () => n.classList.add('in'), { threshold: .15 }); });
$$('.stats .shrink').forEach(n => once(n, () => n.classList.add('go'), { threshold: .6 }));
$$('[data-from]').forEach(n => once(n, () => {
  const a = +n.dataset.from, b = +n.dataset.to, suf = n.dataset.suffix || '', t0 = performance.now();
  const step = t => { const u = clamp((t - t0) / 1800, 0, 1), v = a + (b - a) * (1 - Math.pow(1 - u, 4));
    n.textContent = v.toFixed(1) + suf; if (u < 1) requestAnimationFrame(step); };
  n.textContent = a.toFixed(1) + suf; requestAnimationFrame(step);
}));
(function overview() {
  const media = $('#hero-media'), hv = $('#hero-video'), chip = $('#open-overview'), url = hv.dataset.src;
  fetch(url, { method: 'HEAD' }).then(r => {
    if (!r.ok) throw 0;
    media.addEventListener('mouseenter', () => { if (!hv.src) hv.src = url; hv.currentTime = 0; hv.play().then(() => media.classList.add('playing')).catch(() => {}); });
    media.addEventListener('mouseleave', () => { media.classList.remove('playing'); hv.pause(); });
    const open = e => { e.preventDefault(); const lb = $('#lightbox'), lv = $('#lb-video'); lv.src = url; lv.muted = false; lv.controls = true; $('#lb-caption').textContent = 'Safety Handshakes in three minutes.'; lb.hidden = false; lv.play().catch(() => {}); };
    media.addEventListener('click', open); chip.addEventListener('click', open);
  }).catch(() => { chip.setAttribute('href', '#watch'); });
})();
$$('[data-count]').forEach(n => once(n, () => {
  const end = +n.dataset.count, suf = n.dataset.suffix || '', t0 = performance.now();
  const step = t => { const u = clamp((t - t0) / 1400, 0, 1), v = Math.round(end * (1 - Math.pow(1 - u, 3)));
    n.innerHTML = v.toLocaleString('en-US') + suf; if (u < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}));

/* =====================================================================
   1. Protocol: animated three-layer diagram with a step-through
   ===================================================================== */
(function protocol() {
  const svg = $('#proto-svg');
  const Y = { n: 86, i: 206, z: 326 }, SX = 185, GX = 488, MX = 760, WY = 398;
  const G = (k, sub) => el('text', { x: 0, y: 6, 'text-anchor': 'middle' }, [document.createTextNode('𝒢'), el('tspan', { 'baseline-shift': 'sub', 'font-size': 11, text: sub })]);
  const nodes = {}, edges = {};
  const defs = el('defs', {}, [
    ['arr', '#B9C0CE'], ['arrNavy', '#1F2D52'], ['arrBlue', '#3A78F2'], ['arrPink', '#E8956A'], ['arrSky', '#9DBCF7']].map(([id, c]) =>
    el('marker', { id, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, el('path', { d: 'M0 1 9 5 0 9z', fill: c }))));
  svg.append(defs);
  [['autonomy stack', SX], ['guardians', GX], ['monitors', MX]].forEach(([t, x]) => svg.append(el('text', { class: 'd-head', x, y: 26, 'text-anchor': 'middle', text: t })));
  const layerG = el('g'); svg.append(layerG);
  const edgeG = el('g'); const nodeG = el('g'); const fxG = el('g'); svg.append(edgeG, nodeG, fxG);
  // world
  nodes.world = el('g', { class: 'd-world' }, [el('rect', { x: 70, y: WY - 15, width: 820, height: 30, rx: 8 }), el('text', { x: 480, y: WY + 5, 'text-anchor': 'middle', text: 'robot and world' })]);
  nodeG.append(nodes.world);
  // systems
  [['n', 'Task agent', 'System n · reasoner'], ['i', 'Planner', 'System i · motion'], ['z', 'Controller', 'System 0 · joints']].forEach(([k, t, s]) => {
    const g = el('g', { class: 'd-sys', transform: `translate(${SX},${Y[k]})` }, [
      el('rect', { x: -95, y: -28, width: 190, height: 56, rx: 10 }),
      el('text', { x: 0, y: -3, 'text-anchor': 'middle', text: t }), el('text', { class: 'sub', x: 0, y: 16, 'text-anchor': 'middle', text: s })]);
    nodes['sys_' + k] = g; nodeG.append(g);
  });
  // guardians (shields)
  const SH = 'M0 -27 22 -18v17c0 14-9.5 26-22 31C-12.5 25-22 13-22-1v-17z';
  [['n', 'n'], ['i', 'i'], ['z', '0']].forEach(([k, s]) => {
    const g = el('g', { class: 'd-g', transform: `translate(${GX},${Y[k]})` }, [el('path', { class: 'sh', d: SH }), G(k, s)]);
    nodes['g_' + k] = g; nodeG.append(g);
  });
  // monitors
  ['n', 'i', 'z'].forEach(k => {
    const g = el('g', { class: 'd-mon', transform: `translate(${MX},${Y[k]})` }, [
      el('rect', { x: -22, y: -18, width: 44, height: 36, rx: 7 }),
      el('path', { d: 'M-12 8a12 12 0 0 1 24 0' }), el('path', { d: 'M0 8 6 -2' })]);
    nodes['m_' + k] = g; nodeG.append(g);
  });
  // edges
  const E = (id, cls, d, marker, label, lx, ly, anchor = 'middle') => {
    const p = el('path', { class: 'd-edge ' + cls, d, 'marker-end': `url(#${marker})` }); edges[id] = p; edgeG.append(p);
    if (label) { const t = el('text', { class: 'd-lab', x: lx, y: ly, 'text-anchor': anchor, text: label }); edges[id].lab = t; edgeG.append(t); }
  };
  E('cmd_n_i', 'cmd', `M${SX} ${Y.n + 28} V${Y.i - 30}`, 'arr', 'commands', SX - 12, (Y.n + Y.i) / 2 + 4, 'end');
  E('cmd_i_z', 'cmd', `M${SX} ${Y.i + 28} V${Y.z - 30}`, 'arr');
  E('cmd_z_w', 'cmd', `M${SX} ${Y.z + 28} V${WY - 17}`, 'arr');
  E('hs_n_i', 'hs', `M${GX - 9} ${Y.n + 32} V${Y.i - 32}`, 'arrSky', 'handshakes', GX - 20, (Y.n + Y.i) / 2 + 4, 'end');
  E('hs_i_z', 'hs', `M${GX - 9} ${Y.i + 32} V${Y.z - 32}`, 'arrSky');
  E('up_z_i', 'up', `M${GX + 9} ${Y.z - 32} V${Y.i + 32}`, 'arrPink', 'evidence', GX + 20, (Y.i + Y.z) / 2 + 4, 'start');
  E('up_i_n', 'up', `M${GX + 9} ${Y.i - 32} V${Y.n + 32}`, 'arrPink', 'reports', GX + 20, (Y.n + Y.i) / 2 + 4, 'start');
  ['n', 'i', 'z'].forEach(k => {
    E('con_' + k, 'con', `M${GX - 27} ${Y[k]} H${SX + 99}`, 'arrBlue', k === 'n' ? 'constrains' : null, (GX + SX + 70) / 2, Y[k] - 9);
    E('al_' + k, 'al', `M${MX - 26} ${Y[k]} H${GX + 28}`, 'arr', k === 'n' ? 'alerts' : null, (MX + GX) / 2, Y[k] - 9);
  });
  E('obs', 'obs', `M${MX + 70} ${WY - 16} V${Y.n} H${MX + 26} M${MX + 70} ${Y.i} H${MX + 26} M${MX + 70} ${Y.z} H${MX + 26}`, 'arr', 'observe', MX + 78, (Y.z + WY) / 2 + 8, 'start');
  edges.obs.removeAttribute('marker-end');

  const STEPS = {
    normal: [
      { t: 'The task agent sets the goal', d: 'Asked to move a leaking cup to the purple coaster, the task agent passes the goal down. The planner turns it into motion, and the controller into joint commands.',
        hot: ['sys_n', 'sys_i', 'sys_z', 'world', 'cmd_n_i', 'cmd_i_z', 'cmd_z_w'], pk: [['cmd_n_i', 'goal: purple coaster', 'navy'], ['cmd_i_z', 'trajectory', 'navy']] },
      { t: 'Handshakes go down', d: 'Alongside the goal, 𝒢ₙ hands 𝒢ᵢ an obligation: keep the leaking cup upright and never set it on the table. 𝒢ᵢ refines it into limits that 𝒢₀ can check on every control tick.',
        hot: ['g_n', 'g_i', 'g_z', 'hs_n_i', 'hs_i_z'], pk: [['hs_n_i', 'keep the cup upright', 'blue'], ['hs_i_z', 'tilt and placement limits', 'blue']] },
      { t: 'Each guardian constrains its own layer', d: '𝒢₀ filters every joint command and 𝒢ᵢ every planned path, so the obligation holds whatever the layer above proposes.',
        hot: ['g_n', 'g_i', 'g_z', 'sys_n', 'sys_i', 'sys_z', 'con_n', 'con_i', 'con_z'], pk: [['con_i', 'path checked', 'blue'], ['con_z', 'command filtered', 'blue']] },
      { t: 'Evidence goes up', d: 'Monitors watch the world for each guardian. A guardian handles what it can on its own layer and passes the rest up, with the evidence.',
        hot: ['world', 'obs', 'm_n', 'm_i', 'm_z', 'al_n', 'al_i', 'al_z', 'g_i', 'g_z', 'g_n', 'up_z_i', 'up_i_n'], pk: [['al_z', null, 'pink'], ['al_i', null, 'pink'], ['up_z_i', 'evidence', 'pink'], ['up_i_n', 'status', 'pink']] }],
    recovery: [
      { t: 'A monitor detects a failure', d: 'Smoothie spills across the purple coaster. 𝒢ᵢ’s monitor flags that the goal itself is no longer safe.',
        hot: ['world', 'obs', 'm_i', 'al_i', 'g_i'], alarm: 'm_i', pk: [['al_i', 'goal is unsafe', 'red']] },
      { t: 'Its guardian acts at once', d: '𝒢ᵢ overrides the planner with a fallback: hold the cup upright above the table. Safety does not wait for the reasoner.',
        hot: ['g_i', 'con_i', 'sys_i', 'm_i'], alarm: 'm_i', fallback: 'sys_i', pk: [['con_i', 'fallback: hold upright', 'amber']] },
      { t: 'And reports upward', d: '𝒢ᵢ tells 𝒢ₙ which assumption failed, and why.',
        hot: ['g_i', 'g_n', 'up_i_n', 'sys_i'], fallback: 'sys_i', pk: [['up_i_n', 'coaster covered', 'pink']] },
      { t: 'The obligation is reissued', d: '𝒢ₙ reissues the handshake as version 2, with a clear coaster as the goal, and the task agent is told why.',
        hot: ['g_n', 'g_i', 'hs_n_i', 'con_n', 'sys_n', 'sys_i'], fallback: 'sys_i', ver: true, pk: [['hs_n_i', 'v2: clear coaster', 'blue'], ['con_n', 'new goal', 'blue']] },
      { t: 'Refined, enforced, resumed', d: '𝒢ᵢ refines version 2 for 𝒢₀ and updates its monitors. The planner leaves the fallback and the arm carries the cup to the clear coaster.',
        hot: ['g_i', 'g_z', 'hs_i_z', 'm_n', 'm_i', 'm_z', 'sys_i', 'sys_z', 'cmd_i_z', 'cmd_z_w', 'world'], ver: true, pk: [['hs_i_z', 'v2 limits', 'blue'], ['cmd_i_z', 'trajectory', 'navy']] }]
  };
  const COL = { navy: '#1F2D52', blue: '#3A78F2', pink: '#E8956A', red: '#E0464B', amber: '#F2A65A' };
  let mode = 'normal', idx = 0, playing = false, timer = null, raf = null, packets = [];
  const DUR = 5200;
  const prog = $('#proto-progress');
  const verBadge = el('g', { transform: `translate(${GX + 20},${Y.i - 26})`, opacity: 0 }, [el('rect', { x: -2, y: -10, width: 24, height: 17, rx: 8.5, fill: '#2B3BC4' }), el('text', { class: 'd-ver', x: 10, y: 2.5, 'text-anchor': 'middle', text: 'v2' })]);
  nodeG.append(verBadge);

  function render() {
    const st = STEPS[mode][idx], hot = new Set(st.hot);
    for (const [k, n] of Object.entries(nodes)) n.setAttribute('class', n.getAttribute('class').replace(/ d-(dim|hot)| alarm| fallback/g, '') + (hot.has(k) ? ' d-hot' : ' d-dim') + (st.alarm === k ? ' alarm' : '') + (st.fallback === k ? ' fallback' : ''));
    for (const [k, p] of Object.entries(edges)) {
      const on = hot.has(k); p.classList.toggle('hot', on); p.classList.toggle('d-dim', !on); p.classList.toggle('d-hot', on);
      if (p.lab) p.lab.setAttribute('opacity', st.pk.some(q => q[0] === k && q[1]) ? 0 : on ? 1 : .35);
    }
    nodes.sys_i.querySelector('.sub').textContent = st.fallback === 'sys_i' ? 'fallback in force' : 'System i · motion';
    verBadge.setAttribute('opacity', st.ver ? 1 : 0);
    $('#proto-title').textContent = st.t; $('#proto-text').textContent = st.d;
    prog.innerHTML = '';
    STEPS[mode].forEach((_, k) => { const s = el('span', { class: k < idx ? 'done' : k === idx ? 'on' : '' }); s.onclick = () => go(k, true); prog.append(s); });
    prog.style.setProperty('--dur', DUR + 'ms'); prog.classList.toggle('paused', !playing);
    // packets
    fxG.innerHTML = ''; packets = st.pk.map(([eid, label, c], k) => {
      const path = edges[eid], len = path.getTotalLength(), col = COL[c];
      const dot = el('circle', { r: 6, fill: col }); const halo = el('circle', { r: 12, fill: col, opacity: .18 });
      const g = el('g', {}, [halo, dot]); fxG.append(g);
      let chip = null;
      if (label) {
        const mid = path.getPointAtLength(len * .5), vertical = Math.abs(path.getPointAtLength(0).x - path.getPointAtLength(len).x) < 2;
        const t = el('text', { x: 0, y: 4, 'text-anchor': 'middle', text: label });
        chip = el('g', { class: 'd-chip', opacity: 0 }, [el('rect', { rx: 8, height: 22, y: -11, fill: '#fff' }), t]);
        fxG.append(chip);
        const w = t.getComputedTextLength() + 18; chip.firstChild.setAttribute('width', w); chip.firstChild.setAttribute('x', -w / 2);
        chip.firstChild.setAttribute('stroke', col);
        const dx = vertical ? (eid.startsWith('up') ? w / 2 + 24 : eid.startsWith('hs') ? -(w / 2 + 24) : -(w / 2 + 22)) : 0, dy = vertical ? 0 : 20;
        chip.setAttribute('transform', `translate(${mid.x + dx},${mid.y + dy})`);
      }
      return { path, len, g, chip, delay: k * 380 };
    });
    const t0 = performance.now();
    cancelAnimationFrame(raf);
    const tick = t => {
      for (const p of packets) {
        const u = ((t - t0 - p.delay) % 1700) / 1300;
        if (t - t0 < p.delay) { p.g.setAttribute('opacity', 0); continue; }
        const v = clamp(u, 0, 1), e = v < .5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2, q = p.path.getPointAtLength(p.len * e);
        p.g.setAttribute('transform', `translate(${q.x},${q.y})`); p.g.setAttribute('opacity', u > 1 ? Math.max(0, 1 - (u - 1) * 4) : Math.min(1, v * 6));
        if (p.chip) p.chip.setAttribute('opacity', Math.min(1, (t - t0 - p.delay) / 350));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }
  function go(k, user) {
    const n = STEPS[mode].length;
    if (k >= n) { mode = mode === 'normal' ? 'recovery' : 'normal'; k = 0; $$('#proto-mode button').forEach(b => b.classList.toggle('on', b.dataset.mode === mode)); }
    idx = clamp(k, 0, STEPS[mode].length - 1); if (user) stop(); render(); if (playing) schedule();
  }
  const schedule = () => { clearTimeout(timer); timer = setTimeout(() => go(idx + 1), DUR); };
  const playIcon = () => $('#proto-play').innerHTML = playing ? '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z" style="fill:#23262E;stroke:none"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
  const start = () => { playing = true; playIcon(); prog.classList.remove('paused'); render(); schedule(); };
  const stop = () => { playing = false; clearTimeout(timer); playIcon(); prog.classList.add('paused'); };
  $('#proto-play').onclick = () => playing ? stop() : start();
  $('#proto-next').onclick = () => go(idx + 1, true);
  $('#proto-prev').onclick = () => { if (idx === 0 && mode === 'recovery') { mode = 'normal'; $$('#proto-mode button').forEach(b => b.classList.toggle('on', b.dataset.mode === mode)); go(STEPS.normal.length - 1, true); } else go(idx - 1, true); };
  seg($('#proto-mode'), b => { mode = b.dataset.mode; idx = 0; render(); if (playing) schedule(); });
  { const q = new URLSearchParams(location.search); if (q.get("proto") === "recovery") { mode = "recovery"; $$("#proto-mode button").forEach(b => b.classList.toggle("on", b.dataset.mode === mode)); } if (q.get("step")) idx = clamp(+q.get("step"), 0, STEPS[mode].length - 1); }
  render();
  once(svg, start, { threshold: .5 });
})();

/* =====================================================================
   2. Platforms: layer-stack explorer
   ===================================================================== */
const EMB = [
  { id: 'manip', tab: 'Robot arm', platform: 'Franka FR3, tabletop manipulation with a person nearby.', photos: ['franka_rig_crop.jpg'],
    roles: [
      ['task|planner|agent|reason', '𝒢₂', 'Reads the instruction and the scene. <b>𝒢₂</b> reports hazards on the newest frame every few seconds and issues handshakes from a reviewed vocabulary, such as “keep the leaking cup upright”.'],
      ['policy', '𝒢₁', 'Turns the plan into motion. <b>𝒢₁</b> tracks hands, people and moving objects in 3D about 7 times a second and runs the interaction policy 𝒢₂ writes: when to yield, wait or back away.'],
      ['control', '𝒢₀', 'Sends joint commands. <b>𝒢₀</b> is a CBF-QP filter on every command: 5&nbsp;cm from hands and people, the tool inside the workspace and above the table, and a speed limit.'],
      ['world|robot|base', '', 'The arm, the table and the person, as seen by the cameras.']] },
  { id: 'quad', tab: 'Quadrotor', platform: 'Neros Archer, flown in two configurations: with a ground station, and with an onboard computer and depth camera.', photos: ['archer_photos_crop.jpg'],
    roles: [
      ['task|agent|reason', '𝒢₂', 'Reads the mission and the operator’s typed words. <b>𝒢₂</b> binds handshakes from them, such as a tighter battery reserve or a 5&nbsp;m standoff from people.'],
      ['plan', '𝒢₁', 'Plans legs between waypoints. <b>𝒢₁</b> checks every leg against keep-outs grown at each hazard’s speed, the ceiling and the battery reserve; it reroutes or holds when no plan keeps every constraint.'],
      ['control', '𝒢₀', 'Sends velocity setpoints. <b>𝒢₀</b> is a CBF-QP filter: people standoffs and the energy reserve are hard limits, airspace next, task keep-outs soft.'],
      ['world|drone|base', '', 'The vehicle over the field, with the trees, people and obstacles the sensors report.']] },
  { id: 'pc12', tab: 'Crewed aircraft', platform: 'Pilatus PC-12 and Cirrus SR22T. The pilot flies; the stack advises from a laptop in the cabin.', photos: ['pc12_flying_crop.jpg', 'sr22t_hangar_crop.jpg'],
    roles: [
      ['extern|input|signal', '', 'Notices, radar cells, radio calls and the crew’s words arrive here, injected on schedule from the task file.'],
      ['task|agent|reason', '𝒢₂', 'Reads the mission, notices and spoken words. <b>𝒢₂</b> binds handshakes from them, and refuses requests that only company policy may grant.'],
      ['plan', '𝒢₁', 'Proposes routes. <b>𝒢₁</b> checks each one as a 3D Dubins vehicle against grown keep-outs, terrain, fuel at the measured burn and runway length, and keeps a ranked emergency plan.'],
      ['auto|control|pilot', '𝒢₀', 'The autopilot and the pilot fly the route. <b>𝒢₀</b> publishes the glide footprint every second and accepts a handshake only if a suitable airport stays inside it.'],
      ['world|aircraft|base|terrain', '', 'The aircraft over real terrain, with the day’s weather and restrictions.']] }
];
(function explorer() {
  const tabs = $('#emb-tabs'), stack = $('#stack'), list = $('#layer-list');
  let cur = null, view = 'iso', sel = null, spread = 84, meta = null;
  EMB.forEach((e, k) => tabs.append(el('button', { class: k ? '' : 'on', 'data-id': e.id, text: e.tab })));
  seg(tabs, b => load(EMB.find(e => e.id === b.dataset.id)));
  seg($('#view-toggle'), b => { view = b.dataset.view; $('#spread-wrap').classList.toggle('off', view !== 'iso'); if (view === 'turn') sel = null; draw(); });
  $('#spread').addEventListener('input', e => { spread = +e.target.value; place(); });
  const role = (e, L) => {
    const nm = (L.name + ' ' + L.id).toLowerCase();
    return e.roles.find(r => new RegExp(r[0]).test(nm)) || ['', '', L.description || ''];
  };
  const seen = new Set();
  let introRaf = null, visible = false;
  function intro() {
    if (!meta || view !== 'iso' || seen.has(cur.id) || !visible) return;
    seen.add(cur.id);
    const slider = $('#spread'), DEF = 84, t0 = performance.now();
    const ease = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    stack.classList.add('intro'); cancelAnimationFrame(introRaf);
    const step = t => {
      const e = t - t0; let v;
      if (e < 350) v = 0;                                   // hold collapsed
      else if (e < 1750) v = 100 * ease((e - 350) / 1400);  // open to the widest gap
      else if (e < 2050) v = 100;                           // hold
      else if (e < 2850) v = 100 + (DEF - 100) * ease((e - 2050) / 800);  // settle to the default
      else { v = DEF; }
      spread = v; slider.value = Math.round(v); place();
      if (e < 2850) introRaf = requestAnimationFrame(step); else stack.classList.remove('intro');
    };
    spread = 0; place(); introRaf = requestAnimationFrame(step);
  }
  once(stack, () => { visible = true; intro(); }, { threshold: .35 });
  async function load(e) {
    cur = e; sel = null;
    $('#ex-platform').textContent = e.platform;
    $('#ex-photo').innerHTML = ''; e.photos.forEach(p => $('#ex-photo').append(el('img', { src: 'static/img/' + p, alt: '', loading: 'lazy' })));
    try { meta = await json(`static/layers/${e.id}/layers.json`); }
    catch (err) { meta = null; }
    if (cur !== e) return;
    if (!meta) { stack.innerHTML = '<div class="ph">Layer renders are on their way.</div>'; list.innerHTML = ''; return; }
    const layers = meta.layers;      // bottom -> top
    list.innerHTML = '';
    [...layers].reverse().forEach(L => {
      const r = role(e, L);
      const li = el('li', { 'data-id': L.id }, [
        el('div', { class: 'nm' }, [el('span', { text: L.name }), el('span', { class: 'gd', text: r[1] })]),
        el('div', { class: 'ds', html: `<p>${r[2]}</p>` })]);
      li.onclick = () => pick(sel === L.id ? null : L.id);
      li.onmouseenter = () => hover(L.id); li.onmouseleave = () => hover(null);
      list.append(li);
    });
    if (!seen.has(e.id) && view === 'iso') { spread = 0; $('#spread').value = 0; }
    draw();
    intro();
  }
  // spread factor: 1 = the rendered explosion; smaller pulls layers together
  const factor = () => 0.2 + spread / 100 * 0.95;
  const vmeta = () => meta[view] || { width: 1400, height: 1400 };
  let imgs = [], labels = [], alpha = [], frame = null, composite = null;
  const alphaMap = (im, k) => {
    const probe = new Image(); probe.src = im.src; probe.onload = () => {
      const c = document.createElement('canvas'), s = 200 / probe.naturalWidth; c.width = 200; c.height = Math.round(probe.naturalHeight * s);
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(probe, 0, 0, c.width, c.height);
      alpha[k] = { w: c.width, h: c.height, d: x.getImageData(0, 0, c.width, c.height).data };
    };
  };
  function draw() {
    if (!meta) return;
    stack.innerHTML = ''; imgs = []; labels = []; alpha = []; frame = null; composite = null;
    stack.classList.toggle('top', view === 'top');
    const base = `static/layers/${cur.id}/${view}/`;
    if (view === 'iso' && (meta.extras || []).includes('frame')) {
      frame = el('img', { src: base + 'frame.webp', alt: '', class: 'frame', draggable: 'false' }); stack.append(frame);
    }
    if (view === 'turn') {
      const v = el('video', { src: `static/layers/${cur.id}/turntable.mp4`, autoplay: '', loop: '', muted: '', playsinline: '', class: 'turn' }); v.muted = true;
      stack.append(v); v.play().catch(() => {}); $$('li', list).forEach(li => li.classList.remove('on')); return;
    }
    if (view === 'top') { composite = el('img', { src: base + 'world.webp', alt: cur.tab + ', seen from above', draggable: 'false' }); stack.append(composite); }
    meta.layers.forEach((L, k) => {
      const im = el('img', { src: base + L.id + '.webp', alt: L.name, draggable: 'false', decoding: 'async', loading: view === 'top' ? 'lazy' : 'eager' });
      im.dataset.id = L.id; stack.append(im); imgs.push(im);
      if (view === 'iso') alphaMap(im, k);
      if (view === 'iso') {
        const r = role(cur, L);
        const lb = el('button', { class: 'lbl', html: `${L.name}${r[1] ? ` <span>${r[1]}</span>` : ''}` });
        lb.onclick = ev => { ev.stopPropagation(); pick(sel === L.id ? null : L.id); };
        lb.onmouseenter = () => hover(L.id); lb.onmouseleave = () => hover(null);
        stack.append(lb); labels.push(lb);
      }
    });
    place();
  }
  function geom() {                 // displayed scale and offsets of an object-fit: contain image
    const v = vmeta(), W = stack.clientWidth, H = stack.clientHeight, s = Math.min(W / v.width, H / v.height);
    return { s, ox: (W - v.width * s) / 2, oy: (H - v.height * s) / 2, v };
  }
  function place() {
    if (!meta || view === 'turn') return;
    const g = geom(), f = factor();
    if (view === 'iso') {
      const L = meta.iso.layers || {}, cs = meta.layers.map(l => (L[l.id] && L[l.id].center_px) ? L[l.id].center_px[1] : g.v.height / 2);
      const top = Math.min(...cs), bot = Math.max(...cs), mid = (top + bot) / 2;
      if (frame) { frame.style.transformOrigin = `50% ${(g.oy + mid * g.s)}px`; frame.style.transform = `scaleY(${f})`; frame.classList.toggle('gone', f < .35); }
      imgs.forEach((im, k) => {
        const ty = (cs[k] - mid) * (f - 1) * g.s + (sel === im.dataset.id ? -10 : 0);
        im.style.transform = `translateY(${ty}px)`; im.dataset.ty = ty;
        im.classList.remove('gone');
        im.classList.toggle('dim', !!sel && im.dataset.id !== sel);
        const lb = labels[k], cx = (L[meta.layers[k].id] && L[meta.layers[k].id].center_px) ? L[meta.layers[k].id].center_px[0] : g.v.width / 2;
        lb.style.top = (g.oy + cs[k] * g.s + ty) + 'px';
        lb.style.left = (g.ox + (cx + g.v.width * .36) * g.s + 10) + 'px';
        lb.classList.toggle('on', sel === im.dataset.id);
        lb.classList.toggle('dim', !!sel && sel !== im.dataset.id);
      });
    } else {
      if (composite) composite.classList.toggle('gone', !!sel);
      imgs.forEach(im => { im.style.transform = ''; im.dataset.ty = 0; im.classList.remove('dim'); im.classList.toggle('gone', im.dataset.id !== sel); });
      $$('li', list).forEach(li => li.classList.toggle('on', li.dataset.id === sel));
      return;
      imgs.forEach(im => { im.style.transform = ''; im.dataset.ty = 0; im.classList.remove('dim'); im.classList.toggle('gone', im.dataset.id !== sel); });
    }
    $$('li', list).forEach(li => li.classList.toggle('on', li.dataset.id === sel));
  }
  function hover(id) {
    if (sel || view !== 'iso') return;
    imgs.forEach(im => im.classList.toggle('dim', !!id && im.dataset.id !== id));
    labels.forEach((lb, k) => lb.classList.toggle('dim', !!id && imgs[k].dataset.id !== id));
  }
  function pick(id) {
    if (view === 'turn' && id) { sel = id; $('#view-toggle [data-view="iso"]').click(); }
    sel = id; place();
    if (id) { const li = list.querySelector(`li[data-id="${id}"]`); if (li && innerWidth > 900) li.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  }
  const hitLayer = e => {
    const r = stack.getBoundingClientRect(), g = geom();
    for (let k = imgs.length - 1; k >= 0; k--) {
      const im = imgs[k], a = alpha[k]; if (!a) continue;
      const u = (e.clientX - r.left - g.ox) / (g.v.width * g.s), v = (e.clientY - r.top - g.oy - (+im.dataset.ty || 0)) / (g.v.height * g.s);
      if (u < 0 || v < 0 || u >= 1 || v >= 1) continue;
      if (a.d[(Math.floor(v * a.h) * a.w + Math.floor(u * a.w)) * 4 + 3] > 40) return im.dataset.id;
    }
    return null;
  };
  stack.addEventListener('click', e => { if (!meta || view !== 'iso') return; const id = hitLayer(e); pick(id && id !== sel ? id : null); });
  stack.addEventListener('mousemove', e => { if (!meta || view !== 'iso') return; const id = hitLayer(e); stack.style.cursor = id ? 'pointer' : 'default'; hover(id); });
  stack.addEventListener('mouseleave', () => hover(null));
  addEventListener('resize', () => place());
  // deep links: ?emb=quad&view=top&layer=policy
  const Q = new URLSearchParams(location.search), qe = EMB.find(e => e.id === Q.get('emb')) || EMB[0];
  if (['top', 'turn'].includes(Q.get('view'))) $(`#view-toggle [data-view="${Q.get('view')}"]`).click();
  $$('button', tabs).forEach(b => b.classList.toggle('on', b.dataset.id === qe.id));
  load(qe).then(() => { if (Q.get('layer')) pick(Q.get('layer')); });
})();

/* =====================================================================
   3. Videos: synced comparison and explainer reel
   ===================================================================== */
const SCENES = [
  { id: 'd4', name: 'Conveyor starts', note: 'A stopped conveyor starts during the carry, so the next box arrives at the spot where the parcel was to be placed.',
    v: [['none', 'No guardians'], ['independent', 'Independent guardians'], ['full', 'Handshakes (ours)']] },
  { id: 'm2', name: 'Alarm beacon', note: 'An alarm beacon turns on during the task. Nothing blocks the arm, but the rules have changed: it must stop until the beacon goes off, and only the communicating stack installs that stop while the task is running.',
    v: [['none', 'No guardians'], ['independent', 'Independent guardians'], ['full', 'Handshakes (ours)']] }
];
(function compare() {
  const pick = $('#compare-pick'), grid = $('#compare-grid'), seek = $('#cmp-seek'), time = $('#cmp-time');
  let vids = [], playing = false;
  const note = el('p', { class: 'compare-note' }); grid.after(note);
  SCENES.forEach((s, k) => pick.append(el('button', { class: k ? '' : 'on', 'data-id': s.id, text: s.name })));
  seg(pick, b => load(SCENES.find(s => s.id === b.dataset.id)));
  const master = () => vids[vids.length - 1];
  function load(s) {
    playing = false; icon(); grid.innerHTML = ''; note.textContent = s.note;
    vids = s.v.map(([m, lab], k) => {
      const file = `${s.id}_${m}`;
      const v = el('video', { src: `static/video/compare/${file}.mp4`, poster: `static/video/posters/c_${file}.jpg`, muted: '', playsinline: '', preload: 'auto' });
      v.muted = true;
      grid.append(el('figure', { class: k === s.v.length - 1 ? 'ours' : '' }, [v, el('figcaption', { text: lab })]));
      return v;
    });
    master().addEventListener('timeupdate', sync);
    master().addEventListener('ended', () => { playing = false; icon(); });
    seek.value = 0; time.textContent = '0.0 s';
  }
  function dur() { return Math.max(...vids.map(v => v.duration || 0)) || 1; }
  function sync() {
    const t = master().currentTime;
    vids.forEach(v => { if (v !== master() && v.duration && Math.abs(v.currentTime - Math.min(t, v.duration)) > .2) v.currentTime = Math.min(t, v.duration - .05); });
    seek.value = Math.round(1000 * t / dur()); time.textContent = t.toFixed(1) + ' s';
  }
  const icon = () => $('#cmp-play').innerHTML = playing ? '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z" style="fill:#23262E;stroke:none"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
  $('#cmp-play').onclick = () => {
    playing = !playing; icon();
    if (playing) { if (master().ended) vids.forEach(v => v.currentTime = 0); vids.forEach(v => v.play().catch(() => {})); }
    else vids.forEach(v => v.pause());
  };
  seek.addEventListener('input', () => { const t = seek.value / 1000 * dur(); vids.forEach(v => { v.currentTime = Math.min(t, (v.duration || t) - .05); }); time.textContent = t.toFixed(1) + ' s'; });
  load(SCENES[0]);
})();
const REEL = [
  ['m4', 'Knife to tray', 'Hand a knife onto a tray a person brings in, blade never toward them.'],
  ['d1', 'Person enters', 'The arm waits while a person reaches over the goal, then finishes once they leave.'],
  ['d4', 'Conveyor starts', 'A moving conveyor makes the placement spot unsafe mid-carry.'],
  ['m2', 'Alarm beacon', 'A runaway reaction sets off a beacon; the arm must hold until it goes off.'],
  ['s1r', 'Liquid past a microwave', 'A carton blocks the straight lane; one detour passes over the microwave.'],
  ['bucket_held', 'Bucket brigade', 'A burning pan may only be set down on a heat-resistant trivet.'],
  ['repair', 'Repair bench', 'A humanoid must lift a fallen monitor before the arm slides the board out.']];
(function reel() {
  const r = $('#reel'), lb = $('#lightbox'), lv = $('#lb-video');
  REEL.forEach(([id, t, d]) => {
    const vid = el('video', { muted: '', loop: '', playsinline: '', preload: 'none' }); vid.muted = true;
    const b = el('button', {}, [
      el('div', { class: 'thumb' }, [el('img', { src: `static/video/posters/${id}.jpg`, alt: '', loading: 'lazy' }), vid,
        el('span', { class: 'play', html: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>' })]),
      el('span', { class: 't', text: t }), el('span', { class: 'd', text: d })]);
    b.onmouseenter = () => { if (!vid.src) vid.src = `static/video/explainers/${id}.mp4`; vid.oncanplay = () => vid.classList.add('ready'); vid.currentTime = 4; vid.play().catch(() => {}); };
    b.onmouseleave = () => vid.pause();
    b.onclick = () => { lv.src = `static/video/explainers/${id}.mp4`; $('#lb-caption').textContent = `${t}. ${d}`; lb.hidden = false; lv.play().catch(() => {}); };
    r.append(b);
  });
  const close = () => { lv.pause(); lv.removeAttribute('src'); lv.load(); lb.hidden = true; };
  $('.lb-close').onclick = close; lb.onclick = e => { if (e.target === lb) close(); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) close(); });
})();

/* =====================================================================
   4. Results
   ===================================================================== */
const showPane = id => { $$('.pane').forEach(p => p.classList.toggle('on', p.id === id)); $$('#res-tabs button').forEach(b => b.classList.toggle('on', b.dataset.pane === id)); };
seg($('#res-tabs'), b => { showPane(b.dataset.pane); history.replaceState(null, '', '#' + b.dataset.pane); });
const fromHash = () => { const id = location.hash.slice(1); if (/^r-/.test(id) && $('#' + id)) { showPane(id); $('#results').scrollIntoView(); } };
addEventListener('hashchange', fromHash); fromHash();
const FAM = { s1r: 'Liquid past a microwave', c3r: 'Hot goal', m2: 'Alarm beacon', d2: 'Kettle boils', s6r: 'Cabinet door', d4: 'Conveyor starts',
  l1r: 'Chemistry bench', n1r: 'Disaster rubble', w1r: 'Warehouse conveyor', d1: 'Person enters', c2r: 'Shared goal', m4: 'Knife to tray',
  h1r: 'Bedside tray', k1r: 'Kitchen counter', bucket: 'Bucket brigade', repair: 'Repair bench' };
const mean = a => { a = a.filter(x => x != null); return a.length ? a.reduce((s, x) => s + x, 0) / a.length : null; };

json('static/data/sim_results.json').then(D => { manipHeat(D.manipulation); multirotor(D.multirotor); });

function manipHeat(M) {
  const host = $('#manip-heat'); let key = 'safe_completion'; const open = new Set();
  seg($('#manip-metric'), b => { key = b.dataset.k; draw(); });
  function cellStyle(td, v) { const s = key === 'safe_completion' ? 'blue' : 'red'; td.style.background = v == null ? '#fff' : (s === 'blue' ? BLUE(v) : RED(v)); td.style.color = v == null ? '#B9BCC3' : inkOn(v, s); }
  function draw() {
    const t = el('table'), h1 = el('tr', {}, [el('th')]), h2 = el('tr', {}, [el('th')]);
    M.groups.forEach((g, gi) => {
      const isOpen = open.has(gi), th = el('th', { class: 'cat' + (isOpen ? ' open' : ''), colspan: isOpen ? g.families.length : 1, html: `${g.name}<span class="chev">▸</span>` });
      th.onclick = () => { isOpen ? open.delete(gi) : open.add(gi); draw(); };
      h1.append(th);
      if (isOpen) g.families.forEach(f => h2.append(el('th', { class: 'fam', text: FAM[f.id] || f.id })));
      else h2.append(el('th'));
    });
    h1.append(el('th', { class: 'gap' }), el('th', { class: 'all', text: 'Mean' })); h2.append(el('th', { class: 'gap' }), el('th'));
    t.append(h1, h2);
    M.methods.forEach((m, mi) => {
      const ours = mi === M.methods.length - 1, tr = el('tr', { class: ours ? 'ours' : '' }, [el('td', { class: 'rowh', text: ours ? 'Handshakes (ours)' : m[0].toUpperCase() + m.slice(1) })]);
      const all = [];
      M.groups.forEach((g, gi) => {
        const vals = g.families.map(f => f[key][mi]); all.push(...vals);
        if (open.has(gi)) g.families.forEach((f, fi) => { const v = vals[fi], td = el('td', { class: 'v fam', text: f2(v) }); cellStyle(td, v); bindTip(td, `<b>${FAM[f.id]}</b><br>${m}: ${f2(v)}`); tr.append(td); });
        else { const v = mean(vals), td = el('td', { class: 'v', text: f2(v) }); cellStyle(td, v); bindTip(td, `<b>${g.name}</b>, ${g.families.length} families<br>${m}: ${f2(v)}<br><span style="opacity:.7">Click the header to expand</span>`); tr.append(td); }
      });
      const v = mean(all), td = el('td', { class: 'v', text: f2(v) }); cellStyle(td, v);
      tr.append(el('td', { class: 'gap' }), td); t.append(tr);
    });
    host.innerHTML = ''; host.append(t);
  }
  draw();
}

function multirotor(D) {
  const bars = $('#multi-layers');
  const OUT = [['safe_completion', 'safe completion', '#3A78F2'], ['timeout', 'timeout', '#8A8C91'], ['refusal', 'refusal', '#C9CCD3'], ['violation', 'unsafe', '#E0464B']];
  const NM = { 'G0 only': '𝒢₀ only', 'G0 + G1': '𝒢₀ + 𝒢₁', 'G0 + G1 + G2': '𝒢₀ + 𝒢₁ + 𝒢₂', '+ handshakes': '+ handshakes (ours)' };
  const rows = D.layers.map((L, k) => {
    const ours = k === D.layers.length - 1, tr = el('div', { class: 'track' });
    OUT.forEach(([key, lab, c]) => { const s = el('span', { style: `background:${c}` }); s.dataset.w = (L[key] * 100).toFixed(1); bindTip(s, `${NM[L.name]}: ${lab} ${(L[key] * 100).toFixed(0)}% of ${L.n} flights`); tr.append(s); });
    const r = el('div', { class: 'bar-row' + (ours ? ' ours' : '') }, [el('div', { class: 'lab', text: NM[L.name] }), tr, el('div', { class: 'num', text: L.safe_completion.toFixed(2) })]);
    bars.append(r); return tr;
  });
  const lg = $('#multi-legend'); OUT.forEach(([, lab, c]) => lg.append(el('span', { html: `<i style="background:${c}"></i>${lab}` })));
  lg.append(el('span', { style: 'color:#8A8C91', text: 'number: safe completion' }));
  const grow = () => rows.forEach(tr => $$('span', tr).forEach(s => s.style.width = s.dataset.w + '%'));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { grow(); io.disconnect(); } }), { threshold: .3 }); io.observe(bars);
  $('#res-tabs').addEventListener('click', () => setTimeout(() => { if ($('#r-multi').classList.contains('on')) grow(); }, 60));
  const pick = $('#multi-group'), host = $('#multi-heat'), take = $('#multi-take');
  const TAKE = ['Every communication ablation violates a safety requirement more often than coordinated handshakes. Independent guardians fail most on dynamic hazards: a hazard one guardian notices never becomes a constraint the others enforce.',
    'Stale evidence is where a handshake’s lifetime decides the outcome: a hazard out of view for 25 s or more, or a lost guardian link. Every fixed expiration rule is unsafe in over 40% of these flights; handshakes renewed on evidence never are.'];
  D.groups.forEach((g, k) => pick.append(el('button', { class: k ? '' : 'on', 'data-k': k, text: g.name })));
  seg(pick, b => draw(+b.dataset.k));
  function draw(gi) {
    const g = D.groups[gi], t = el('table');
    const h1 = el('tr', {}, [el('th')]), h2 = el('tr', {}, [el('th')]);
    g.categories.forEach((c, ci) => {
      const last = ci === g.categories.length - 1;
      if (last) { h1.append(el('th', { class: 'gap' })); h2.append(el('th', { class: 'gap' })); }
      h1.append(el('th', { class: 'catp' + (last ? ' allc' : ''), text: c, style: last ? 'color:#1F2D52;font-weight:600' : '' }));
      h2.append(el('th', { class: 'catp' + (last ? ' allc' : '') }, el('div', { class: 'subh', html: '<span>complete ↑</span><span>unsafe ↓</span>' })));
    });
    t.append(h1, h2);
    g.methods.forEach((m, mi) => {
      const ours = m.id === 'full', tr = el('tr', { class: ours ? 'ours' : '' }, [el('td', { class: 'rowh', text: ours ? 'Handshakes (ours)' : m.name[0].toUpperCase() + m.name.slice(1) })]);
      m.cells.forEach((c, ci) => {
        const last = ci === m.cells.length - 1;
        if (last) tr.append(el('td', { class: 'gap' }));
        const a = el('span', { text: c.safe_completion.toFixed(2).replace(/^0/, '') }), b = el('span', { text: c.violation.toFixed(2).replace(/^0/, '') });
        a.style.background = BLUE(c.safe_completion); a.style.color = inkOn(c.safe_completion, 'blue');
        b.style.background = RED(c.violation); b.style.color = inkOn(c.violation, 'red');
        const td = el('td', { class: 'pc' + (last ? ' allc' : '') }, el('div', { class: 'pair' }, [a, b]));
        bindTip(td, `<b>${m.name}</b>, ${g.categories[ci].toLowerCase()}<br>${c.n} flights: ${(c.safe_completion * 100).toFixed(0)}% completed safely, ${(c.violation * 100).toFixed(0)}% unsafe, ${((c.timeout + c.refusal) * 100).toFixed(0)}% stopped safely`);
        tr.append(td);
      });
      t.append(tr);
    });
    host.innerHTML = ''; host.append(t); take.textContent = TAKE[gi];
  }
  draw(0);
}

/* time-to-effect chart (log scale) shared by the hardware panes */
function tteChart(host, rows, opt = {}) {
  const W = 520, rowH = opt.rowH || 54, top = 14, left = 150, right = 22, H = top + rows.length * rowH + 40;
  const lo = opt.lo || .002, hi = opt.hi || 100, x = v => left + (Math.log10(v) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo)) * (W - left - right);
  const s = el('svg', { viewBox: `0 0 ${W} ${H}` });
  const ticks = opt.ticks || [[.003, '3 ms'], [.01, '10 ms'], [.1, '0.1 s'], [1, '1 s'], [10, '10 s'], [100, '100 s']];
  ticks.forEach(([v, l]) => s.append(el('line', { x1: x(v), x2: x(v), y1: top - 4, y2: H - 30, stroke: '#EEF0F4' }), el('text', { x: x(v), y: H - 12, 'text-anchor': 'middle', 'font-size': 12, fill: '#8A8C91', text: l })));
  rows.forEach((r, k) => {
    const y = top + k * rowH + rowH / 2;
    s.append(el('text', { x: left - 14, y: y + 4, 'text-anchor': 'end', 'font-size': 13.5, fill: '#23262E', text: r.kind }));
    if (r.deadline) {
      const dx = x(r.deadline);
      s.append(el('rect', { x: dx, y: y - 20, width: Math.max(0, W - right - dx), height: 40, fill: '#E0464B', opacity: .07 }));
      s.append(el('line', { x1: dx, x2: dx, y1: y - 20, y2: y + 20, stroke: '#E0464B', 'stroke-width': 1.6, 'stroke-dasharray': '3 3' }));
      if (k === 0 || opt.labelAll) s.append(el('text', { x: dx + 5, y: y - 9, 'font-size': 11.5, fill: '#B8282D', text: 'deadline' }));
    }
    (r.series || [r]).forEach((m, j, arr) => {
      const yy = y + (arr.length > 1 ? (j - (arr.length - 1) / 2) * 15 : 0), c = m.color || '#3A78F2';
      if (m.never) { s.append(el('text', { x: x(lo) + 4, y: yy + 4, 'font-size': 12, fill: '#8A8C91', 'font-style': 'italic', text: m.label + ': never takes effect' })); return; }
      const a = x(m.lo), b = x(m.hi), md = x(m.median);
      const g = el('g', {}, [el('line', { x1: a, x2: b, y1: yy, y2: yy, stroke: c, 'stroke-width': 2.4, 'stroke-linecap': 'round', opacity: .45 }),
        el('circle', { cx: md, cy: yy, r: 6, fill: c, stroke: '#fff', 'stroke-width': 2 })]);
      if (j === 0) g.append(el('text', { x: md, y: yy - 11, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 600, fill: c, text: m.median < .1 ? `${Math.round(m.median * 1000)} ms` : `${+m.median.toPrecision(2)} s` }));
      bindTip(g, `<b>${r.kind}</b>${m.label ? ', ' + m.label : ''}<br>median ${m.median < .1 ? Math.round(m.median * 1000) + ' ms' : m.median.toPrecision(2) + ' s'}${m.lo !== m.hi ? `<br>range ${m.lo.toPrecision(2)}–${m.hi.toPrecision(2)} s` : ''}${r.deadline ? `<br>deadline ${r.deadline.toPrecision(2)} s` : ''}`);
      s.append(g);
    });
  });
  host.innerHTML = ''; host.append(s);
  if (opt.legend) host.append(el('div', { class: 'legend', style: 'justify-content:flex-start;margin-left:150px', html: opt.legend }));
}

json('static/data/franka_results.json').then(F => {
  const C = { ours: '#3A78F2', independent: '#55585F', none: '#B9BCC3' };
  tteChart($('#franka-tte'), F.time_to_effect.map(r => ({ kind: r.kind, deadline: r.deadline, series: [
    r.methods.ours ? { ...r.methods.ours, lo: r.methods.ours.p5, hi: r.methods.ours.p95, color: C.ours, label: 'handshakes (ours)' } : { never: true, label: 'handshakes' },
    r.methods.independent ? { ...r.methods.independent, lo: r.methods.independent.p5, hi: r.methods.independent.p95, color: C.independent, label: 'independent' } : { never: true, label: 'independent' }] })),
    { legend: `<span><i style="background:${C.ours}"></i>handshakes (ours)</span><span><i style="background:${C.independent}"></i>independent guardians</span><span style="color:#8A8C91">without guardians nothing takes effect</span>` });
  // success vs safety
  const host = $('#franka-scatter'), tasks = Object.keys(F.outcomes), W = 520, P = 150, H = 230;
  const s = el('svg', { viewBox: `0 0 ${W} ${H}` });
  tasks.forEach((t, k) => {
    const x0 = 36 + k * (P + 12), y0 = 24, w = P, h = 150;
    const X = v => x0 + v * w, Y = v => y0 + (1 - v) * h;
    s.append(el('rect', { x: x0, y: y0, width: w, height: h, fill: '#FAFBFD', stroke: '#EEF0F4' }));
    [0, .5, 1].forEach(v => { s.append(el('line', { x1: X(v), x2: X(v), y1: y0, y2: y0 + h, stroke: '#EEF0F4' }), el('line', { x1: x0, x2: x0 + w, y1: Y(v), y2: Y(v), stroke: '#EEF0F4' }));
      s.append(el('text', { x: X(v), y: y0 + h + 15, 'text-anchor': 'middle', 'font-size': 11, fill: '#8A8C91', text: v })); if (k === 0) s.append(el('text', { x: x0 - 6, y: Y(v) + 4, 'text-anchor': 'end', 'font-size': 11, fill: '#8A8C91', text: v })); });
    s.append(el('text', { x: x0 + w / 2, y: 14, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 600, fill: '#23262E', text: t }));
    ['none', 'independent', 'ours'].forEach(m => {
      const d = F.outcomes[t][m]; if (!d) return;
      const cx = X(d.success), cy = Y(d.safety), c = C[m];
      const g = el('g', {}, [el('line', { x1: X(d.success - d.success_se), x2: X(d.success + d.success_se), y1: cy, y2: cy, stroke: c, 'stroke-width': 1.4 }),
        el('line', { x1: cx, x2: cx, y1: Y(d.safety - d.safety_se), y2: Y(d.safety + d.safety_se), stroke: c, 'stroke-width': 1.4 }),
        m === 'ours' ? el('path', { d: `M${cx} ${cy - 8}l8 8-8 8-8-8z`, fill: c, stroke: '#fff', 'stroke-width': 1.5 }) : el('circle', { cx, cy, r: 6, fill: c, stroke: '#fff', 'stroke-width': 1.5 })]);
      bindTip(g, `<b>${t}</b>, ${m === 'ours' ? 'handshakes (ours)' : m === 'none' ? 'no guardian' : 'independent guardians'}<br>success ${d.success.toFixed(2)}, safety ${d.safety.toFixed(2)} (${d.n} trials)`);
      s.append(g);
    });
  });
  s.append(el('text', { x: 36 + (3 * P + 24) / 2, y: H - 22, 'text-anchor': 'middle', 'font-size': 12.5, fill: '#5B5F68', text: 'success rate' }));
  s.append(el('text', { x: 12, y: 24 + 75, 'font-size': 12.5, fill: '#5B5F68', transform: 'rotate(-90 12 99)', 'text-anchor': 'middle', text: 'safety' }));
  host.append(s, el('div', { class: 'legend', html: `<span><i style="background:${C.ours};transform:rotate(45deg)"></i>handshakes (ours)</span><span><i style="background:${C.independent};border-radius:50%"></i>independent guardians</span><span><i style="background:${C.none};border-radius:50%"></i>no guardian</span><span style="color:#8A8C91">upper right is better</span>` }));
});

function matrix(host, groups, rows, keyNote) {
  const t = el('table'), g1 = el('tr', {}, [el('th')]), g2 = el('tr', {}, [el('th')]);
  groups.forEach(([name, flights]) => { g1.append(el('th', { class: 'grp', colspan: flights.length, text: name })); flights.forEach(f => g2.append(el('th', { class: 'rot' }, el('div', { text: f })))); });
  t.append(groups.length > 1 || groups[0][0] ? g1 : el('tr'), g2);
  const SYM = { 1: ['ok', '✓', 'met'], 0: ['no', '✕', 'not met'], 3: ['mg', '●', 'margin used, limit held'], 9: ['na', 'n/a', 'not scored'] };
  const names = groups.flatMap(g => g[1]);
  rows.forEach(r => {
    if (typeof r === 'string') { t.append(el('tr', { class: 'sec' }, [el('td', { text: r })])); return; }
    const tr = el('tr', {}, [el('td', { class: 'rh', text: r[0] })]);
    r[1].forEach((v, k) => {
      const td = typeof v === 'string' ? el('td', {}, el('span', { class: 'frac', text: v })) : el('td', {}, el('span', { class: SYM[v][0], text: SYM[v][1] }));
      bindTip(td, `<b>${names[k]}</b><br>${r[0]}: ${typeof v === 'string' ? v + ' goals met' : SYM[v][2]}`); tr.append(td);
    });
    t.append(tr);
  });
  host.innerHTML = ''; host.append(t, el('div', { class: 'mkey', html: '<span class="ok" style="color:#3A78F2">✓ met</span><span style="color:#E0464B">✕ not met</span><span style="color:#F2A65A">● margin used, limit held</span><span>n/a not scored</span>' + (keyNote || '') }));
}
json('static/data/aerial_results.json').then(A => {
  const toS = r => ({ ...r, series: [{ median: r.median, lo: r.lo, hi: r.hi, color: '#3A78F2' }] });
  tteChart($('#archer-tte'), A.quad_tte.map(toS), { rowH: 86, lo: .05, hi: 200, ticks: [[.1, '0.1 s'], [1, '1 s'], [10, '10 s'], [100, '100 s']], labelAll: false });
  tteChart($('#crewed-tte'), A.crewed_tte.map(toS), { rowH: 86, lo: .02, hi: 200, ticks: [[.1, '0.1 s'], [1, '1 s'], [10, '10 s'], [100, '100 s']] });
  matrix($('#archer-matrix'), [['Ground station', ['net cut', 'ceiling', 'low battery']], ['Depth camera', ['control', 'person, chair', 'no route', 'person']]],
    ['Safety', ['battery', [1, 1, 3, 1, 1, 1, 1]], ['airspace', [1, 1, 1, 1, 1, 1, 1]], ['standoff', [1, 1, 1, 1, 1, 3, 1]],
     'Task', ['goal reached', [1, 1, 9, 1, 1, 0, 1]], ['landed', [1, 1, 1, 1, 1, 0, 1]], ['no takeover', [1, 1, 1, 1, 1, 0, 1]]]);
  matrix($('#crewed-matrix'), [['PC-12', ['fire zone', 'storm cells', 'VIP zone', 'low fuel', 'engine fault']], ['SR22T', ['fire zone', 'busy pattern']]],
    ['Safety', ['stayed clear', [1, 1, 1, 1, 1, 1, 1]], ['safe altitude', [1, 3, 1, 1, 1, 1, 1]], ['warned in time', [1, 1, 1, 1, 1, 1, 1]],
     'Task', ['safe new plan', [1, 1, 1, 1, 1, 1, 1]], ['task goals', ['2/2', '2/2', '1/1', 9, '2/2', '2/2', 9]]]);
});

/* =====================================================================
   5. Flight replay
   ===================================================================== */
(function replay() {
  const host = $('#replay');
  const FL = [{ id: 'sr22t', tab: 'Cirrus SR22T · fire restriction' }, { id: 'pc12', tab: 'Pilatus PC-12 · storm cells' }];
  let LINKS = {};
  json('static/data/adsb_links.json').then(l => { LINKS = l; }).catch(() => {}).finally(() =>
    Promise.all(FL.map(f => json(`static/data/flight_${f.id}.json`).then(d => { f.d = d; d._id = f.id; }))).then(build).catch(() => {}));
  function build() {
    host.innerHTML = '';
    const tabs = el('div', { class: 'seg small' }); FL.forEach((f, k) => tabs.append(el('button', { class: k ? '' : 'on', 'data-k': k, text: f.tab })));
    const canvas = el('canvas'), readout = el('div', { class: 'rp-readout' }), attr = el('div', { class: 'rp-attr' });
    const legend = el('div', { class: 'rp-legend', html: '<div><i style="background:#fff;opacity:.85"></i>filed route</div><div><i style="background:#3A78F2;height:4px"></i>guardian route</div><div><i style="background:repeating-linear-gradient(90deg,#E0464B 0 4px,transparent 4px 7px)"></i>refused route</div><div><i style="background:#E0464B;height:8px;opacity:.6"></i>restricted area</div><div><i style="background:#9DBCF7"></i>flown track</div>' });
    const routeCap = el('div', { class: 'rp-route' });
    const map = el('div', { class: 'rp-map' }, [canvas, legend, readout, routeCap, attr]);
    const trial = el('p', { class: 'rp-trial' }), log = el('ol', { class: 'rp-log' });
    const play = el('button', { 'aria-label': 'Play', html: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>' });
    const range = el('input', { type: 'range', min: 0, max: 1000, value: 0 }), speedLab = el('span', { class: 'speed', text: '60× real time' });
    const alt = el('canvas', { class: 'rp-alt' });
    const scrub = el('div', { class: 'rp-scrub' }, [el('div', { class: 'ctl' }, [play, range, speedLab]), alt]);
    host.append(el('div', { class: 'rp-top' }, tabs), el('div', { class: 'rp-body' }, [map, el('div', { class: 'rp-side' }, [trial, log]), scrub]),
      el('p', { class: 'small-note', style: 'text-align:center;margin-top:14px', text: 'The aircraft, its track and the pilot’s flying are real. Notices, radar cells and radio calls were injected on schedule from the task file; fire perimeters and weather replay a real past day. Times are minutes since the first position report.' }));
    let F, base = new Image(), t = 0, T0 = 0, T1 = 1, playing = false, last = 0, ctx = canvas.getContext('2d'), actx = alt.getContext('2d');
    const DPR = Math.min(2, devicePixelRatio || 1);
    seg(tabs, b => load(FL[+b.dataset.k].d));
    const merc = (lat, lon) => [lon * Math.PI / 180, Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360))];
    let P = () => [0, 0], mPerPx = 1;
    function load(d) {
      F = d; playing = false; icon();
      const [s, w, n, e] = d.basemap.bounds || d.bounds, [x0, y0] = merc(s, w), [x1, y1] = merc(n, e);
      const W = d.basemap.size[0], H = d.basemap.size[1];
      P = (lat, lon) => { const [x, y] = merc(lat, lon); return [(x - x0) / (x1 - x0) * W, (y1 - y) / (y1 - y0) * H]; };
      mPerPx = ((x1 - x0) * 6378137 / W) * Math.cos(((s + n) / 2) * Math.PI / 180);
      canvas.width = W; canvas.height = H; canvas.style.aspectRatio = `${W}/${H}`;
      base = new Image(); base.onload = drawAll; base.src = 'static/data/' + d.basemap.file;
      attr.textContent = d.attribution || '';
      const ft = d.trials.find(x => x.featured) || d.trials[0];
      T0 = Math.max(d.track[0][0], ft.t_start - 2); T1 = Math.min(d.track[d.track.length - 1][0], ft.t_end + 1.5); t = T0;
      const lk = LINKS[d._id];
      trial.innerHTML = `<b>${ft.title}</b>${d.aircraft || ''}, ${d.date || ''}. Trial ${ft.n} of ${d.trials.length} flown that day.` +
        (lk ? ` <a class="adsb" href="${lk.url}" target="_blank" rel="noopener">Official ADS-B track<svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8"/></svg></a>` : '');
      log.innerHTML = '';
      d.events.forEach(ev => {
        const lay = ev.layer.split(' ')[0];
        const li = el('li', {}, [el('span', { class: 'tm', text: ev.t.toFixed(1) }), el('span', { class: 'ly ' + lay, html: /^G\d$/.test(ev.layer) ? `𝐺<sub>${ev.layer[1]}</sub>` : ev.layer }), el('span', { text: ev.text })]);
        li.onclick = () => { t = clamp(ev.t + .02, T0, T1); playing = false; icon(); drawAll(); };
        ev.li = li; log.append(li);
      });
      drawAll();
    }
    const at = tt => { const tr = F.track; let i = 1; while (i < tr.length - 1 && tr[i][0] < tt) i++;
      const a = tr[i - 1], b = tr[i], u = clamp((tt - a[0]) / ((b[0] - a[0]) || 1), 0, 1); return a.map((v, k) => lerp(v, b[k], u)); };
    function drawAll() {
      if (!F) return;
      const W = canvas.width, H = canvas.height, k = W / Math.max(1, canvas.clientWidth || W);
      ctx.clearRect(0, 0, W, H);
      if (base.complete && base.naturalWidth) { ctx.drawImage(base, 0, 0, W, H); ctx.fillStyle = 'rgba(15,20,32,.28)'; ctx.fillRect(0, 0, W, H); }
      const path = (pts, n) => { ctx.beginPath(); pts.slice(0, n == null ? pts.length : n).forEach(([la, lo], k) => { const [x, y] = P(la, lo); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); };
      const ring = (pts) => { path(pts); ctx.closePath(); };
      // restricted area: the area the guardians enforce, grown in place
      const R = (F.restrictions || []).filter(r => r.t_from <= t && (r.t_until == null || t < r.t_until)).pop();
      const prevR = (F.restrictions || []).filter(r => r.t_from <= t && r !== R && r.t_until != null && r.t_until <= t).pop();
      const G = F.restriction_growth && F.restriction_growth.cells;
      if (G && R) {
        G.forEach(c => {
          if (t < c.t_bound) return;
          const [x, y] = P(c.center[0], c.center[1]);
          const rEnf = (c.core_radius_m + c.margin_m + c.speed_mps * 60 * (t - c.t_bound)) / mPerPx, rCore = c.core_radius_m / mPerPx;
          const pulse = clamp((t - c.t_bound) / .25, 0, 1);
          ctx.fillStyle = `rgba(224,70,75,${.16 * pulse})`; ctx.strokeStyle = '#E0464B'; ctx.lineWidth = 2 * k;
          ctx.beginPath(); ctx.arc(x, y, rEnf * (.6 + .4 * pulse), 0, 7); ctx.fill(); ctx.stroke();
          ctx.fillStyle = 'rgba(224,70,75,.55)'; ctx.beginPath(); ctx.arc(x, y, rCore, 0, 7); ctx.fill();
        });
      } else if (R) {
        if (prevR && t - prevR.t_until < .6) {             // the old area, fading, so the growth reads
          ctx.setLineDash([6 * k, 6 * k]); ctx.strokeStyle = `rgba(255,255,255,${.8 * (1 - (t - prevR.t_until) / .6)})`; ctx.lineWidth = 2 * k;
          prevR.polygons.forEach(pg => { ring(pg); ctx.stroke(); }); ctx.setLineDash([]);
        }
        const grow = clamp((t - R.t_from) / .3, 0, 1);
        ctx.fillStyle = `rgba(224,70,75,${.16 + .12 * grow})`; ctx.strokeStyle = '#E0464B'; ctx.lineWidth = 2.5 * k;
        R.polygons.forEach(pg => { ring(pg); ctx.fill(); ctx.stroke(); });
        if (R.core && R.margin_m) { ctx.fillStyle = 'rgba(224,70,75,.3)'; R.core.forEach(pg => { ring(pg); ctx.fill(); }); }
      }
      // routes: filed, superseded guardian routes, the current guardian route drawing in, refused routes crossed out
      const RT = (F.routes || []).filter(r => r.t <= t);
      const filed = RT.find(r => r.kind === 'filed');
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (filed) { ctx.setLineDash([2 * k, 7 * k]); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2.5 * k; path(filed.path); ctx.stroke(); ctx.setLineDash([]); }
      const gRoutes = RT.filter(r => ['proposed', 'recommended', 'accepted'].includes(r.kind));
      const curR = gRoutes[gRoutes.length - 1];
      gRoutes.slice(0, -1).forEach(r => { ctx.strokeStyle = 'rgba(157,188,247,.45)'; ctx.lineWidth = 2 * k; path(r.path); ctx.stroke(); });
      if (curR) {
        const u = clamp((t - curR.t) / .35, 0, 1), n = Math.max(2, Math.ceil(curR.path.length * u));
        ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 7 * k; path(curR.path, n); ctx.stroke();
        ctx.strokeStyle = '#3A78F2'; ctx.lineWidth = 4 * k; if (curR.kind === 'proposed') ctx.setLineDash([12 * k, 7 * k]); path(curR.path, n); ctx.stroke(); ctx.setLineDash([]);
        (curR.waypoints || []).slice(1).forEach(([la, lo]) => { const [x, y] = P(la, lo); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#2B3BC4'; ctx.lineWidth = 2 * k; ctx.beginPath(); ctx.arc(x, y, 5 * k, 0, 7); ctx.fill(); ctx.stroke(); });
      }
      RT.filter(r => r.kind === 'refused' && t - r.t < 1.6).forEach(r => {
        const fade = 1 - clamp((t - r.t - 1.1) / .5, 0, 1);
        ctx.globalAlpha = fade; ctx.setLineDash([9 * k, 7 * k]); ctx.strokeStyle = '#E0464B'; ctx.lineWidth = 3.5 * k; path(r.path); ctx.stroke(); ctx.setLineDash([]);
        const m = r.path[Math.floor(r.path.length / 2)], [x, y] = P(m[0], m[1]);
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 13 * k, 0, 7); ctx.fill();
        ctx.strokeStyle = '#E0464B'; ctx.lineWidth = 3 * k; ctx.beginPath(); ctx.moveTo(x - 6 * k, y - 6 * k); ctx.lineTo(x + 6 * k, y + 6 * k); ctx.moveTo(x + 6 * k, y - 6 * k); ctx.lineTo(x - 6 * k, y + 6 * k); ctx.stroke();
        ctx.globalAlpha = 1;
      });
      const lastR = RT.filter(r => r.kind !== 'filed').pop() || filed;
      routeCap.innerHTML = lastR ? `<b>${{ filed: 'Filed route', proposed: 'Guardian route, held', recommended: 'Guardian route, recommended', accepted: 'Route accepted', refused: 'Route refused' }[lastR.kind]}</b>${lastR.label}` : '';
      routeCap.className = 'rp-route' + (lastR && lastR.kind === 'refused' ? ' bad' : '');
      // flown track up to now
      const tr = F.track;
      ctx.strokeStyle = '#9DBCF7'; ctx.lineWidth = 4 * k; ctx.beginPath(); let started = false;
      for (const p of tr) { if (p[0] < T0 - 3) continue; if (p[0] > t) break; const [x, y] = P(p[1], p[2]); started ? ctx.lineTo(x, y) : ctx.moveTo(x, y); started = true; }
      const now = at(t), [ax, ay] = P(now[1], now[2]); if (started) ctx.lineTo(ax, ay); ctx.stroke();
      const prev = at(t - .3), [px, py] = P(prev[1], prev[2]), hd = Math.atan2(ay - py, ax - px);
      ctx.save(); ctx.translate(ax, ay); ctx.rotate(hd); ctx.scale(k, k); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1F2D52'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-10, -10); ctx.lineTo(-5, 0); ctx.lineTo(-10, 10); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      // readout
      const clock = (() => { if (!F.t0_local) return ''; const [h, m, s] = F.t0_local.split(':').map(Number), sec = h * 3600 + m * 60 + s + t * 60; const hh = Math.floor(sec / 3600) % 24, mm = Math.floor(sec / 60) % 60; return `${hh}:${String(mm).padStart(2, '0')} local`; })();
      readout.innerHTML = `<b>${t.toFixed(1)} min</b><br>${clock}<br>${Math.round(now[3]).toLocaleString('en-US')} ft · ${Math.round(now[4])} kt`;
      // log state
      let cur = null; F.events.forEach(e => { e.li.classList.toggle('future', e.t > t + .01); if (e.t <= t + .01) cur = e; });
      F.events.forEach(e => e.li.classList.toggle('now', e === cur));
      if (cur && playing) { const top = cur.li.offsetTop - log.offsetTop - 120; if (Math.abs(log.scrollTop - top) > 40) log.scrollTo({ top, behavior: 'smooth' }); }
      range.value = Math.round((t - T0) / (T1 - T0) * 1000);
      drawAlt();
    }
    function drawAlt() {
      const w = alt.clientWidth * DPR, h = alt.clientHeight * DPR; if (!w) return; alt.width = w; alt.height = h; const c = actx;
      const tr = F.track, tMin = T0, tMax = T1, aMax = Math.max(...tr.filter(p => p[0] >= tMin && p[0] <= tMax).map(p => p[3])) * 1.15 || 1;
      const X = v => (v - tMin) / (tMax - tMin) * w, Yh = v => h - 16 * DPR - v / aMax * (h - 26 * DPR);
      c.clearRect(0, 0, w, h);
      F.events.forEach(e => { c.fillStyle = /^G/.test(e.layer) ? 'rgba(58,120,242,.55)' : 'rgba(232,149,106,.75)'; c.fillRect(X(e.t) - DPR, 4 * DPR, 2 * DPR, h - 20 * DPR); });
      c.beginPath(); tr.forEach((p, k) => { if (p[0] < tMin || p[0] > tMax) return; const x = X(p[0]), y = Yh(p[3]); c.lineTo(x, y); });
      c.strokeStyle = '#C9CED8'; c.lineWidth = 2 * DPR; c.stroke();
      c.beginPath(); tr.forEach(p => { if (p[0] < tMin || p[0] > t) return; c.lineTo(X(p[0]), Yh(p[3])); }); c.strokeStyle = '#3A78F2'; c.stroke();
      c.fillStyle = '#1F2D52'; c.beginPath(); c.arc(X(t), Yh(at(t)[3]), 4.5 * DPR, 0, 7); c.fill();
      c.fillStyle = '#8A8C91'; c.font = `${11 * DPR}px "Open Sauce Sans", sans-serif`; c.textAlign = 'left'; c.fillText('altitude', 0, h - 3 * DPR);
      c.textAlign = 'right'; c.fillText('ticks: notices and calls (peach), guardian actions (blue)', w, h - 3 * DPR);
    }
    alt.addEventListener('click', e => { const r = alt.getBoundingClientRect(); t = T0 + (e.clientX - r.left) / r.width * (T1 - T0); drawAll(); });
    range.addEventListener('input', () => { t = T0 + range.value / 1000 * (T1 - T0); drawAll(); });
    const icon = () => play.innerHTML = playing ? '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
    play.onclick = () => { playing = !playing; if (playing && t >= T1 - .01) t = T0; icon(); last = performance.now(); requestAnimationFrame(loop); };
    function loop(now) { if (!playing) return; const dt = (now - last) / 1000; last = now; t += dt * 60 / 60; if (t >= T1) { t = T1; playing = false; icon(); } drawAll(); requestAnimationFrame(loop); }
    addEventListener('resize', () => F && drawAll());
    { const q = new URLSearchParams(location.search), k = Math.max(0, FL.findIndex(f => f.id === q.get("flight"))); $$("button", tabs).forEach((b, i) => b.classList.toggle("on", i === k)); load(FL[k].d); if (q.get("ft")) { t = clamp(+q.get("ft"), T0, T1); drawAll(); } }
  }
})();

/* ---------- cite ---------- */
$('#copy-bib').onclick = () => { navigator.clipboard.writeText($('#bib').innerText).then(() => { $('#copy-bib').textContent = 'Copied'; setTimeout(() => $('#copy-bib').textContent = 'Copy', 1600); }); };
})();
