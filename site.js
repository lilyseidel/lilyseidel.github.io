/* Pages, menu, scrolling and sound. All words come from content.js. */
(() => {
const S = window.SITE, D = document, $ = s => D.querySelector(s), $$ = s => [...D.querySelectorAll(s)];
const calmQ = matchMedia('(prefers-reduced-motion:reduce)'), fine = matchMedia('(hover:hover) and (pointer:fine)').matches; let calm = calmQ.matches;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';'), get = p => p.split('.').reduce((o, k) => o?.[k], S);
const safe = u => /^(https?:|mailto:|tel:|[\w./#-]+$)/i.test(u || '') && !/^\s*javascript:/i.test(u) ? u : '#';
const ARROW = '<svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2 2l9 9M11 3.5V11H3.5"/></svg>';
const HOUR = { home: 'Before dawn', work: 'Morning', now: 'Noon', abilities: 'Late afternoon', interests: 'Dusk', contact: 'Night' };
const LIST = { work: S.work?.projects, now: S.now?.items, abilities: S.abilities?.items, interests: S.interests?.items };
const PAGES = ['home', 'work', 'now', 'abilities', 'interests', 'contact'].filter(p => !(p in LIST) || LIST[p]?.length);
const label = p => p === 'home' ? 'Home' : S[p].menu || p;
const slug = t => t.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'item';
const jobs = (S.work?.projects || []).map((p, i, a) => ({ ...p, id: 'work-' + slug(p.title) + (a.findIndex(q => slug(q.title) === slug(p.title)) < i ? '-' + i : ''), art: p.image, gal: p.gallery?.length ? p.gallery : [] }));

/* turn every page colour by look.hue, to match the world */
const hue = +S.look?.hue || 0;
if (hue) for (const v of ['ink', 'paper', 'blue', 'coral', 'butter', 'sky']) { const h = getComputedStyle(D.documentElement).getPropertyValue('--' + v).trim(), c = `oklch(from ${h} l c calc(h + ${hue}))`; if (CSS.supports('color', c)) D.documentElement.style.setProperty('--' + v, c); }

D.title = S.name + (S.role ? ', ' + S.role : '');
$$('[data-t]').forEach(e => e.textContent = get(e.dataset.t) || '');
const split = (e, t) => { let i = 0; e.setAttribute('aria-label', t); e.innerHTML = t.split(' ').map(w => `<span class="w" aria-hidden="true">${[...w].map(c => `<span class="c" style="--i:${i++}">${esc(c)}</span>`).join('')}</span>`).join(' '); };
$$('[data-s]').forEach(e => split(e, get(e.dataset.s) || ''));

/* menu and dial */
$('#nav').innerHTML = PAGES.filter(p => ['work', 'now', 'abilities', 'contact'].includes(p)).map(p => `<a href="#${p}"><span>${esc(label(p))}</span><span aria-hidden="true">${esc(label(p))}</span></a>`).join('');
$('#mlist').innerHTML = PAGES.map(p => `<li><a href="#${p}" data-p="${p}" aria-label="${esc(label(p))}">${[...label(p)].map((c, i) => `<span class="l" aria-hidden="true" style="--i:${i}">${esc(c)}</span>`).join('')}</a></li>`).join('');
const spot = i => { const a = Math.PI * (1 - (i + .35) / (PAGES.length - .3)); return [230 + Math.cos(a) * 200, 220 - Math.sin(a) * 200]; };
$('#dots').innerHTML = PAGES.map((p, i) => { const [x, y] = spot(i); return `<circle cx="${x}" cy="${y}" r="4"/>`; }).join('');
const dial = p => { const i = Math.max(0, PAGES.indexOf(p)), [x, y] = spot(i); $('#dsun').style.transform = `translate(${x}px,${y}px)`; $('#dsun').style.fill = p === 'contact' ? 'var(--paper)' : p === 'interests' ? 'var(--coral)' : ''; $('#dhour').textContent = HOUR[p] || ''; };
$$('#mlist a').forEach(a => ['pointerenter', 'focus'].forEach(e => a.addEventListener(e, () => dial(a.dataset.p)))); $('#mlist').addEventListener('pointerleave', () => dial(root(page)));
const menu = on => { D.body.classList.toggle('menu-open', on); $('#menu').inert = !on; $('#burger').setAttribute('aria-expanded', on); $('#burger').setAttribute('aria-label', on ? 'Close menu' : 'Open menu'); $('main').inert = on; if (on) dial(root(page)); };
$('#burger').onclick = () => menu(!D.body.classList.contains('menu-open'));
addEventListener('keydown', e => { if (e.key === 'Escape') { if (D.body.classList.contains('menu-open')) { menu(false); $('#burger').focus(); } else if (page.startsWith('work-')) location.hash = 'work'; } });

/* the line on the home page resolves out of moving letters */
const GLY = 'abcdefghijklmnopqrstuvwxyz/|_-+=';
function decode(e, t) {
  cancelAnimationFrame(decode.r); if (calm) { e.textContent = t; return; } const t0 = performance.now() + 900, C = [...t];
  const run = now => { const n = (now - t0) / 17, k = Math.max(0, Math.floor(n)); if (k >= C.length + 9) { e.textContent = t; return; }
    e.innerHTML = C.map((c, i) => i < k - 8 || c === ' ' ? esc(c) : i < k ? `<b>${esc(GLY[(i * 7 + (now / 45 | 0)) % GLY.length])}</b>` : `<i>${esc(c)}</i>`).join(''); decode.r = requestAnimationFrame(run); };
  decode.r = requestAnimationFrame(run);
}

/* fill the pages */
const first = PAGES[1]; $('#cta').href = '#' + first; $('#cta').innerHTML = (first === 'work' ? 'See the work' : esc(label(first))) + ARROW;
const pic = (src, alt = '') => `<span class="pic">${src ? `<img src="${esc(src)}" alt="${esc(alt)}">` : ''}</span>`;
if (jobs.length) {
  $('#cards').innerHTML = jobs.map(j => `<a class="card" href="#${j.id}" data-ring="Open" data-type="${esc(j.type)}">${pic(j.art)}<span class="cap"><h3>${esc(j.title)}</h3><span>${esc([j.type, j.year].filter(Boolean).join(', '))}</span></span><p>${esc(j.summary)}</p></a>`).join('');
  const types = [...new Set(jobs.map(j => j.type).filter(Boolean))]; $('#sample').textContent = S.sampleNote || ''; if (!S.sampleNote) $('#sample').remove();
  $('#filters').innerHTML = ['', ...types].map((t, i) => `<button aria-pressed="${!i}" data-f="${esc(t)}">${esc(t || 'All')}<sup>${t ? jobs.filter(j => j.type === t).length : jobs.length}</sup></button>`).join(''); if (types.length < 2) $('#filters').remove();
  $('#filters')?.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('#filters button').forEach(x => x.setAttribute('aria-pressed', x === b)); $$('.card').forEach(c => c.hidden = b.dataset.f && c.dataset.type !== b.dataset.f); kick = 60; });
}
const Q = [['var(--coral)', 'var(--ink)'], ['var(--blue)', 'var(--paper)'], ['var(--butter)', 'var(--ink)']], WAVE = '<svg viewBox="0 0 400 16" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" d="M0 9Q25 0 50 9T100 9T150 9T200 9T250 9T300 9T350 9T400 9V16H0Z"/></svg>';
$('#tides').innerHTML = (S.now?.items || []).map((n, i) => { const has = n.progress !== undefined && n.progress !== '', v = has ? Math.max(0, Math.min(100, +n.progress || 0)) : 56, big = n.mark || (has ? v + '%' : ''); return `<article class="tide f" style="--n:${i + 2};--v:${v};--q:${Q[i % 3][0]};--r:${v < 26 ? 'var(--ink)' : Q[i % 3][1]}"><div class="tank"><div class="sea">${WAVE}</div><span class="st">${esc(n.stage)}</span><span class="pc">${esc(big)}</span></div><h3>${esc(n.title)}</h3><p>${esc(n.note)}</p></article>`; }).join('');
$('#abl').innerHTML = (S.abilities?.items || []).map((a, i) => `<div class="ab"><button aria-expanded="${!i}" aria-controls="ab${i}">${esc(a.name)}<i aria-hidden="true"></i></button><div class="in${i ? '' : ' open'}" id="ab${i}"><div><p>${esc(a.detail)}</p><p>${esc(a.tools)}</p></div></div></div>`).join('');
if (S.abilities?.more?.length) $('#abl').insertAdjacentHTML('afterend', `<div class="more f" style="--n:5"><h3>${esc(S.abilities.moreTitle)}</h3><dl>${S.abilities.more.map(m => `<div><dt>${esc(m.name)}</dt><dd>${esc(m.note)}</dd></div>`).join('')}</dl></div>`);
$('#abl').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const on = b.getAttribute('aria-expanded') !== 'true'; $$('#abl button').forEach(x => { const o = x === b && on; x.setAttribute('aria-expanded', o); x.closest('.ab').querySelector('.in').classList.toggle('open', o); }); });
const C = S.contact || {}; $('#mail').textContent = C.email || ''; $('#mail').href = 'mailto:' + (C.email || '');
$('#links').innerHTML = `<button class="pill" id="copy">Copy email</button>` + [...(C.resume ? [{ label: 'Résumé', url: C.resume }] : []), ...(C.links || [])].map(l => `<a class="pill line" href="${esc(safe(l.url))}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join('');
$('#copy').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(C.email); b.textContent = 'Email copied'; } catch { getSelection().selectAllChildren($('#mail')); b.textContent = 'Email selected'; } setTimeout(() => b.textContent = 'Copy email', 2200); };
$$('.on-to').forEach(a => { const p = PAGES[PAGES.indexOf(a.closest('section').id) + 1]; if (!p) return a.remove(); a.href = '#' + p; a.innerHTML = `Next <b>${esc(label(p))}</b>`; });

/* interests: an endless field you can pull around */
const F = { x: 0, y: 0, vx: .25, vy: .12, tiles: [], drag: null }, IT = S.interests?.items || []; let iart = IT.map(i => i.image);
function field() {
  if (!IT.length) return; const small = innerWidth < 700, cw = small ? 210 : 330, ch = small ? 270 : 370; let cols = Math.ceil(innerWidth / cw) + 2, rows = Math.ceil(innerHeight / ch) + 2; rows += rows % 2;
  while (cols * rows < IT.length) cols++; Object.assign(F, { cw, ch, cols, rows }); const R = ['50%', '50% 50% 50% 8%', '46% 54% 60% 40%/55% 42% 58% 45%', '50% 8%', '50% 50% 8% 8%', '62% 38% 45% 55%/45% 60% 40% 55%'];
  const step = [3, 5, 1].find(s => IT.length % s) || 1;
  $('#field').innerHTML = Array.from({ length: cols * rows }, (_, i) => { const c = i % cols, r = i / cols | 0, k = (c + r * step) % IT.length, dup = i !== [...Array(cols * rows).keys()].find(j => ((j % cols) + (j / cols | 0) * step) % IT.length === k), s = (small ? 128 : 176) + ((c * 7 + r * 5) % 4) * (small ? 9 : 22);
    return `<div class="tile" style="--s:${s}px;--n:${(c + r) % 9}"${dup ? ' aria-hidden="true"' : ''}><span style="border-radius:${R[(c + r * 2) % 6]}">${iart[k] ? `<img src="${esc(iart[k])}" alt="" draggable="false">` : ''}</span><h3>${esc(IT[k].name)}</h3><p>${esc(IT[k].note)}</p></div>`; }).join('');
  F.tiles = $$('.tile').map((e, i) => { const c = i % cols, r = i / cols | 0; return { e, x: c * cw + (cw - 200) / 2 + ((r * 37 + c * 11) % 46) - 23, y: r * ch + (c % 2 ? ch * .42 : 0) + 20, d: .92 + ((c * 3 + r) % 4) * .05 }; }); drift(0);
}
function drift(dt) {
  if (!F.drag) { F.x += F.vx * dt * 60; F.y += F.vy * dt * 60; const k = Math.pow(.95, dt * 60), b = calm ? 0 : 1; F.vx = F.vx * k + .25 * b * (1 - k); F.vy = F.vy * k + .12 * b * (1 - k); }
  const w = F.cols * F.cw, h = F.rows * F.ch, m = (a, n) => ((a % n) + n) % n; for (const t of F.tiles) t.e.style.transform = `translate3d(${m(t.x + F.x, w) - F.cw}px,${m(t.y + F.y, h) - F.ch}px,0)`;
}
const fe = $('#field');
fe.addEventListener('pointerdown', e => { F.drag = [e.clientX, e.clientY]; F.vx = F.vy = 0; fe.setPointerCapture(e.pointerId); });
fe.addEventListener('pointermove', e => { if (!F.drag) return; const dx = e.clientX - F.drag[0], dy = e.clientY - F.drag[1]; F.x += dx; F.y += dy; F.vx = dx * .8; F.vy = dy * .8; F.drag = [e.clientX, e.clientY]; if (calm) drift(0); });
for (const n of ['pointerup', 'pointercancel']) fe.addEventListener(n, () => F.drag = null);
fe.addEventListener('wheel', e => { e.preventDefault(); F.vx -= e.deltaX * .05; F.vy -= e.deltaY * .05; if (calm) { F.x -= e.deltaX; F.y -= e.deltaY; drift(0); } }, { passive: false });
fe.addEventListener('keydown', e => { const k = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (k) { e.preventDefault(); if (calm) { F.x += k[0] * 80; F.y += k[1] * 80; drift(0); } else { F.vx += k[0] * 9; F.vy += k[1] * 9; } } });

/* one project */
let pplanes = [];
function project(j) {
  const n = jobs[(jobs.indexOf(j) + 1) % jobs.length], art = j.art, g = j.gal;
  $('#pbody').innerHTML = `${pic(art, j.title)}<h2></h2><div class="pg"><p class="lead f">${esc(j.summary)}</p><dl class="f" style="--n:2">${[['Role', j.role], ['Made with', j.madeWith], ['Kind', j.type], ['Where', j.where], ['When', j.dates || j.year]].filter(r => r[1]).map(r => `<div><dt>${r[0]}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</dl><div class="story f" style="--n:3">${(j.story || []).map(p => `<p>${esc(p)}</p>`).join('')}${j.link ? `<p><a class="pill" href="${esc(safe(j.link))}" target="_blank" rel="noopener">Visit the project${ARROW}</a></p>` : ''}</div></div>${g.length ? `<div class="gal">${g.map(s => pic(s)).join('')}</div>` : ''}<a class="on-to" href="#${jobs.length > 1 ? n.id : 'work'}">${jobs.length > 1 ? `Next <b>${esc(n.title)}</b>` : `Back to <b>${esc(label('work'))}</b>`}</a>`;
  split($('#pbody h2'), j.title); $('#project').scrollTop = 0;
}

/* moving between pages */
let page = '', live = false, kick = 0, gl = false, busy = 0; const root = p => p.startsWith('work-') ? 'work' : p, planes = {};
const bendy = () => gl && fine && !calm;
function show(id, instant) {
  if (id === page) return; const was = page, j = jobs.find(x => x.id === id); page = id; menu(false);
  const el = $(j ? '#project' : '#' + id), wasProj = was.startsWith('work-'), same = root(was) === root(id) && was, card = j && planes[id];
  let start = null; if (j && bendy()) { const src = was === 'work' ? card?.el : wasProj ? pplanes[0]?.el : null; if (src) { const b = src.getBoundingClientRect(); if (b.bottom > 0 && b.top < innerHeight && was === 'work') start = [b.left, b.top, b.width, b.height]; } }
  for (const p in planes) planes[p].on = id === 'work';
  pplanes.forEach(p => p.kill()); pplanes = [];
  $$('main section').forEach(s => { if (s !== el || wasProj) s.classList.remove('on'); s.inert = s !== el; });
  if (j) { project(j); if (bendy()) $$('#pbody .pic').forEach((e, i) => { const im = e.querySelector('img'); if (!im) return; const p = World.plane(e, im.src, { like: i ? null : planes[id] }); p.on = true; p.order = 2; if (!i && start) { p.from = start; p.k = 0; p.u.op.value = 1; if (card) card.u.op.value = 0; } pplanes.push(p); }); }
  if (el !== $('#work') || !wasProj) el.scrollTop = 0; tgt = el.scrollTop; cur = el;
  const len = 2.5; if (gl) { World.veil.paperT = j ? 1 : 0; if (root(id) !== World.to) instant ? World.jump(root(id)) : World.go(root(id), len); else if (instant && id === 'home') World.rise(); }
  const wait = instant || calm || same ? 60 : 1150; busy = performance.now() + (calm || instant ? 300 : same ? 700 : len * 1000 - 300); clearTimeout(show.t);
  show.t = setTimeout(() => { el.classList.add('on'); D.body.classList.toggle('light', el.dataset.tone === 'light'); if (was && live) (el.querySelector('h1,h2') || el).setAttribute('tabindex', '-1'), (el.querySelector('h1,h2') || el).focus({ preventScroll: true }); }, wait);
  if (!same && !instant) setTimeout(() => D.body.classList.toggle('light', el.dataset.tone === 'light'), calm ? 0 : 700);
  setTimeout(() => { D.body.dataset.page = root(page); }, instant || calm || !was ? 0 : 700); if (id === 'home') decode($('#say'), S.intro || '');
  D.body.classList.toggle('scrolling', el.classList.contains('scroll')); D.body.classList.toggle('sheet', !!j);
  $$('#nav a,#mlist a').forEach(a => a.getAttribute('href') === '#' + root(id) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const nx = PAGES[PAGES.indexOf(id) + 1], N = $('#next'); N.href = '#' + (nx || 'home'); N.innerHTML = nx ? `Next <b>${esc(label(nx))}</b>` : 'Back to <b>dawn</b>';
  sound.mood(root(id));
}
const route = instant => { const h = location.hash.slice(1); show(PAGES.includes(h) || jobs.some(j => j.id === h) ? h : 'home', instant === true); };
addEventListener('hashchange', () => { if (live) route(); });
const step = d => { if (performance.now() < busy) return; const p = PAGES[PAGES.indexOf(page) + d]; if (p) { busy = performance.now() + 1500; location.hash = p; } };
/* on pages with nothing to scroll, scrolling carries you onward */
let acc = 0; for (const id of ['#home', '#contact']) $(id).addEventListener('wheel', e => { acc = acc * .8 + e.deltaY; if (Math.abs(acc) > 70) { step(Math.sign(acc)); acc = 0; } }, { passive: true });
let ty = null; $('#home').addEventListener('touchstart', e => ty = e.touches[0].clientY, { passive: true }); $('#home').addEventListener('touchend', e => { if (ty !== null && ty - e.changedTouches[0].clientY > 60) step(1); ty = null; }, { passive: true });

/* eased wheel scrolling, so pictures on the canvas stay locked to the page */
let tgt = 0, cur = null, own = 0;
$$('.scroll').forEach(s => { s.addEventListener('wheel', e => { if (!bendy() || e.ctrlKey) return; e.preventDefault(); const u = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1; tgt = Math.max(0, Math.min(s.scrollHeight - s.clientHeight, tgt + e.deltaY * u)); }, { passive: false }); s.addEventListener('scroll', () => { if (s === cur && Math.abs(s.scrollTop - own) > 2) { tgt = own = s.scrollTop; } }); });

/* pointer */
const ring = $('#ring'), rp = { x: 0, y: 0, tx: 0, ty: 0 };
addEventListener('pointermove', e => { rp.tx = e.clientX; rp.ty = e.clientY; if (gl) World.point(e.clientX, e.clientY); if (fine && e.pointerType === 'mouse') { ring.style.opacity = 1; const r = e.target.closest?.('[data-ring]'), f = e.target.closest?.('#field'), t = r ? r.dataset.ring : f ? 'Drag' : ''; if (t) ring.textContent = t; ring.classList.toggle('big', !!t); } }, { passive: true });
addEventListener('pointerdown', e => { if (gl) World.point(e.clientX, e.clientY, true); }, { passive: true }); D.documentElement.addEventListener('pointerleave', () => ring.style.opacity = 0);

/* sound: a slow pad over lapping water, all synthesised */
const sound = (() => {
  let A, out, on = false, voices = [], mood = 'home', timer; const K = { home: [220, 277.2, 329.6, 415.3], work: [196, 246.9, 293.7, 370], now: [261.6, 329.6, 392, 493.9], abilities: [174.6, 220, 261.6, 329.6], interests: [185, 220, 277.2, 329.6], contact: [146.8, 220, 261.6, 329.6] };
  function start() {
    A = new (window.AudioContext || window.webkitAudioContext)(); out = A.createGain(); out.gain.value = 0; out.connect(A.destination);
    const len = A.sampleRate * 6, b = A.createBuffer(1, len, A.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < len; i++) { l = (l + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 3.2 * Math.min(1, i / 4000, (len - i) / 4000); }
    const n = A.createBufferSource(); n.buffer = b; n.loop = true; const f = A.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = .5; const g = A.createGain(); g.gain.value = .22; const o = A.createOscillator(), og = A.createGain(); o.frequency.value = .13; og.gain.value = .13; o.connect(og).connect(g.gain); n.connect(f).connect(g).connect(out); n.start(); o.start();
    const lp = A.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; const dl = A.createDelay(2), fb = A.createGain(); dl.delayTime.value = .62; fb.gain.value = .48; lp.connect(out); lp.connect(dl); dl.connect(fb).connect(dl); dl.connect(out);
    voices = K[mood].flatMap((q, i) => [0, 5].map(c => { const v = A.createOscillator(), vg = A.createGain(), lf = A.createOscillator(), lg = A.createGain(); v.type = i ? 'sine' : 'triangle'; v.frequency.value = q / (i ? 1 : 2); v.detune.value = c; vg.gain.value = .032; lf.frequency.value = .05 + i * .023 + c * .004; lg.gain.value = .026; lf.connect(lg).connect(vg.gain); v.connect(vg).connect(lp); v.start(); lf.start(); return { v, i }; }));
    timer = setInterval(() => { if (!on || D.hidden) return; const q = K[mood][Math.random() * 4 | 0] * (Math.random() < .5 ? 2 : 4), v = A.createOscillator(), g2 = A.createGain(), t = A.currentTime; v.frequency.value = q; g2.gain.setValueAtTime(0, t); g2.gain.linearRampToValueAtTime(.035, t + .02); g2.gain.exponentialRampToValueAtTime(.0004, t + 2.6); v.connect(g2).connect(lp); v.start(t); v.stop(t + 2.7); }, 2900);
  }
  return { get on() { return on; }, set(v) { on = v; try { if (v && !A) start(); if (A) { A.resume(); out.gain.setTargetAtTime(v ? .8 : 0, A.currentTime, v ? 1.1 : .25); } } catch { on = false; } $('#snd').setAttribute('aria-pressed', on); $('#snd').setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on'); },
    mood(m) { mood = m; if (A) voices.forEach(({ v, i }) => v.frequency.setTargetAtTime(K[m][i] / (i ? 1 : 2), A.currentTime, 1.4)); } };
})();
$('#snd').onclick = () => sound.set(!sound.on); if (S.look?.sound === false) { $('#snd').style.visibility = 'hidden'; $('#enterS').remove(); $('#enterQ').textContent = 'Enter'; } sound.set(false);

/* the loop */
let last = 0, stop = false, sv = 0;
function tick(now) {
  const dt = Math.min(.1, (now - last) / 1000 || .016); last = now;
  if (cur && cur.classList.contains('scroll')) { const a = cur.scrollTop; if (bendy() && Math.abs(tgt - a) > .5) { own = a + (tgt - a) * (1 - Math.pow(.0012, dt)); cur.scrollTop = own; sv = (cur.scrollTop - a) / Math.max(dt, .008) / 60; } else sv = 0; kick *= Math.pow(.02, dt); const v = Math.max(-90, Math.min(90, sv * 1.5 + kick)); if (gl) { World.vel = tick.v = (tick.v || 0) + (v - (tick.v || 0)) * .16; const p = Math.min(1, cur.scrollTop / 500); World.veil.target = page.startsWith('work-') ? 0 : (World.SPOTS[page]?.veil || 0) + p * .32; } } else if (gl) World.veil.target = 0;
  D.body.classList.toggle('deep', !!cur && cur.classList.contains('scroll') && cur.scrollTop > 50);
  if (page === 'interests' || $('#interests').classList.contains('on')) drift(dt);
  rp.x += (rp.tx - rp.x) * .2; rp.y += (rp.ty - rp.y) * .2; ring.style.transform = `translate(${rp.x}px,${rp.y}px)`;
  if (gl) World.frame(now, dt);
}
const loop = n => { if (!stop) { tick(n); requestAnimationFrame(loop); } };
let rz; addEventListener('resize', () => { if (gl) World.resize(); clearTimeout(rz); rz = setTimeout(field, 200); });
calmQ.addEventListener('change', () => { calm = calmQ.matches; if (gl) World.calm = calm; });

/* open the doors */
const enter = s => { if (live) return; live = true; $('#gate').classList.add('gone'); $('#gate').inert = true; if (s) sound.set(true); page = ''; route(true); }; $('#enterS')?.addEventListener('click', () => enter(true)); $('#enterQ').addEventListener('click', () => enter(false));
const prog = p => $('#gate').style.setProperty('--p', p);
function ready() { prog(1); $('#gate').classList.add('ready'); if (S.look?.enterScreen === false) enter(false); else $('#enterQ').focus({ preventScroll: true }); }
(async () => {
  prog(.12); field(); const want = [], put = [];
  jobs.forEach((j, i) => { if (!j.art) { want.push({ kind: i }); put.push(s => { j.art = s; const c = $$('.card .pic')[i]; c.innerHTML = `<img src="${s}" alt="">`; }); } if (!j.gal.length) for (const t of [.45, 1]) { want.push({ kind: i, turn: t, w: 900, h: 619 }); put.push(s => j.gal.push(s)); } });
  IT.forEach((t, i) => { if (!t.image) { want.push({ kind: i, one: 1, w: 420, h: 420 }); put.push(s => iart[i] = s); } });
  const start = location.hash.slice(1), at = PAGES.includes(root(start)) ? root(start) : 'home';
  try {
    if (!window.World || !D.createElement('canvas').getContext('webgl2')) throw Error('no 3D');
    const r = await World.init({ canvas: $('#world'), name: S.name, hue, calm, start: at, stills: want, covers: l => l.forEach((s, i) => put[i](s)), step: prog });
    gl = true; D.body.classList.add('gl'); D.body.classList.toggle('noname', !r.named); field();
    if (bendy()) $$('.card').forEach((c, i) => { const im = c.querySelector('img'); if (im) planes[jobs[i].id] = World.plane(c.querySelector('.pic'), im.src); });
  } catch (e) { console.warn('Showing the flat version:', e); D.body.classList.add('noname'); }
  if (!window.__still) requestAnimationFrame(loop); ready();
})();
window.__site = { tick, go: h => location.hash = h };
})();
