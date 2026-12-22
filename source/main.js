// The game: screens, input, camera, and the walk from left to right.
import { THREE, foodMaterial, glassMaterial, kitchenEnvironment } from './materials.js';
import * as E from './engine.js';
import { Wall3D, CW, CH } from './wall.js';
import { Stage, Thumbs } from './stage.js';
import { River, fan } from './strands.js';
import { svg } from './icons.js';
import * as A from './audio.js';
import * as Dv from './device.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const { FOODS, PROCESSES, FAMILIES, ELEMENTS, GROUPS, PLACES, TASTES, FORMS, commas, words, cap } = E;
const GLAZES = ['#17594a', '#1d4c86', '#6a2a5a', '#94401f', '#a8761a', '#2c6470', '#5c6420', '#7c2436'];
const glazeAt = i => GLAZES[i % GLAZES.length];
const still = /[?&]still/.test(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- saved between visits: only numbers, never pictures ----------
const KEY = 'hilberts_kitchen_v1';
const save = { book: [], foods: [], procs: [], forms: [], diet: 'veg', picks: 5, sound: true, plates: 0 };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* private window */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* storage is off */ } };
const learn = (list, v) => { if (!save[list].includes(v)) save[list].push(v); };

// ---------- renderer ----------
const gl = $('#gl'), renderer = Dv.firstLight(() => new THREE.WebGLRenderer({ canvas: gl, antialias: true, alpha: true, powerPreference: 'high-performance' }));
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.02; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.autoClear = true;
let ratio = Math.min(2, devicePixelRatio || 1); if (still) ratio = 1;
const scene = new THREE.Scene(), env = kitchenEnvironment(renderer); scene.environment = env; scene.environmentIntensity = .62; scene.background = new THREE.Color('#0c201b');
const cam = new THREE.PerspectiveCamera(36, 1, .1, 80);
const sun = new THREE.DirectionalLight('#fff0d8', 2.5); sun.castShadow = true; sun.shadow.mapSize.setScalar(Dv.touch ? 1024 : 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; sun.shadow.radius = 5; scene.add(sun, sun.target); scene.add(new THREE.HemisphereLight('#fffaf0', '#7c6a4c', .5));
const mats = { food: foodMaterial(.55), glass: glassMaterial(), dish: foodMaterial(.84) };
const wall = new Wall3D(scene, { foodMat: mats.food, glassMat: mats.glass }); wall.slow = still;
const stage = new Stage(scene, mats, mats.dish); stage.g.position.set(0, -2.35, 5.4);
const thumbs = new Thumbs(renderer, env, mats.dish, mats.food, mats.glass);
const river = new River($('#river'));

// ---------- state ----------
const G = { mode: 'title', diet: save.diet, picks: save.picks, path: null, w: null, guide: null, hist: [], left: [], total: 1n, opt: null, name: null, room: null };
const V = { dist: 12.9, distT: 12.9, stage: 0, stageT: 0, reveal: 0, revealT: 0, ox: 0, oy: 0, vx: 6, vy: 3, W: 1, H: 1, cell: 200, par: [0, 0], parT: [0, 0] };
const M = { vx: 0, vy: 0, drag: null, wheel: 0, anim: null, focus: { r: 0, c: 0 }, moved: 0, hold: 0 };
let leads = [], leadJob = [], leadGrow = 0, dirty = true, tTicket = 0, tLead = 0, clock = 0;
const steps = () => G.path ? G.path.steps.length : 0, picked = () => G.path ? 1 + steps() : 0, mod = (a, n) => ((a % n) + n) % n;

function resize() {
  V.W = innerWidth; V.H = innerHeight; renderer.setPixelRatio(ratio); renderer.setSize(V.W, V.H, false); cam.aspect = V.W / V.H; V.shape = Dv.shape(); V.narrow = V.shape === 'tall'; V.side = V.shape === 'side'; wall.cap = Dv.touch || V.shape !== 'wide' ? 170 : 360; dirty = true; layoutRail();
}
function camera(dt) {
  const k = Math.min(1, dt * 3.4); V.dist += (V.distT - V.dist) * Math.min(1, dt * 4); const ease = V.stageT > V.stage ? 1.5 : 2.2; V.stage += (V.stageT - V.stage) * Math.min(1, dt * ease); if (Math.abs(V.stageT - V.stage) < .002) V.stage = V.stageT;
  for (const i of [0, 1]) V.par[i] += (V.parT[i] - V.par[i]) * k; const s = V.stage * V.stage * (3 - 2 * V.stage), mix = (a, b) => a + (b - a) * s;
  const zoomNarrow = V.narrow ? 1.5 : 1; cam.position.set(mix(V.par[0] * .55, V.par[0] * .3), mix(V.par[1] * .35 + .1, .55 + V.par[1] * .15), mix(V.dist, 11.6 + (V.narrow ? 3.4 : V.side ? .6 : 0))); cam.up.set(0, 1, 0); cam.lookAt(mix(V.par[0] * .12, 0), mix(0, -1.72), mix(0, 5.4));
  const pick = G.mode === 'pick'; if (!M.anim?.spin) V.distT = pick ? V.base : V.home; const oxW = V.narrow ? 0 : V.side ? (pick ? V.midX : 0) : pick ? 130 : G.mode === 'title' ? -V.W * .16 : 0, oyW = V.room ? (pick ? V.midY : 0) : pick ? (V.H > 760 ? 88 : 66) : 0, oxS = V.narrow ? 0 : V.side ? V.menuX : Math.min(260, V.W * .17), oyS = V.narrow ? V.H * (V.H < 741 ? .265 : .24) : V.side ? 2 : 14;
  V.ox += (mix(oxW, oxS) - V.ox) * k; V.oy += (mix(oyW, oyS) - V.oy) * k; if (still) { V.ox = mix(oxW, oxS); V.oy = mix(oyW, oyS); } cam.setViewOffset(V.W, V.H, V.ox, V.oy, V.W, V.H); cam.updateMatrixWorld();
  const a = Math.tan(cam.fov * Math.PI / 360) * V.dist; V.vy = a / CH + .75 + Math.abs(V.oy) / V.H * 2 * a / CH; V.vx = a * cam.aspect / CW * .9 + .6 + Math.abs(V.ox) / V.W * 2 * a * cam.aspect / CW; if (V.stage > .3) { V.vy = 2.6; V.vx = 6; }
  const L = V.stage > .5; sun.position.set(L ? -4.5 : -4.2, L ? 5.5 : 7, L ? 13 : 13); sun.target.position.set(0, L ? -2.2 : 0, L ? 5.2 : 0); const c = sun.shadow.camera, sx = L ? 5.5 : a * cam.aspect + 2.4, sy = L ? 4.2 : a + 3; if (c.right !== sx) { c.left = -sx; c.right = sx; c.top = sy; c.bottom = -sy; c.near = 1; c.far = 34; c.updateProjectionMatrix(); }
}
const pv = new THREE.Vector3();
function screen(r, c, dy = 1.25, z = 0) { const q = wall.place(r, c, z); pv.set(q.x, q.y + dy, q.z).project(cam); return { x: (pv.x + 1) / 2 * V.W, y: (1 - pv.y) / 2 * V.H, ok: pv.z < 1 }; }

// ---------- moving along the wall ----------
function glide(r, c, ms = 460, done) { M.anim = { r0: wall.py, c0: wall.px, r1: r, c1: c, t: 0, ms: calm ? 1 : ms, f: t => 1 - Math.pow(1 - t, 3), done }; M.vx = M.vy = 0; }
function spin() {
  if (G.mode !== 'pick' || M.anim?.spin) return; A.wake(); A.spin(); const t = E.randomPick(G.w), n = G.w.rows[t.r].foods.length, c = Math.round(wall.px) + 60 + t.c * 1, r = Math.round(wall.py) + mod(t.r - Math.round(wall.py), G.w.rows.length);
  for (let a = -1; a <= 1; a++) for (let b = -2; b <= 2; b++) wall.queue.push(G.w.at(r + a, c + b));
  if (calm || still) { wall.px = c; wall.py = r; settle(); return; }
  const c0 = wall.px, r0 = wall.py; M.anim = { spin: 1, t: 0, ms: 2500, run(k) { // rush off, jump far while everything is a blur, coast in
    if (k < .24) { const q = k / .24; wall.px = c0 + 11 * q * q; wall.py = r0 + Math.sin(q * 1.5) * .15; } else { const q = 1 - Math.pow(1 - (k - .24) / .76, 3.6); wall.px = c - 34 * (1 - q); wall.py = r - 2 * (1 - q); } V.distT = V.base * (1 + .43 * Math.sin(Math.PI * Math.min(1, k * 1.12))); wall.fast = k > .1 && k < .72; }, done() { wall.fast = false; wall.px = c; wall.py = r; settle(); } }; $('#ticket').classList.add('busy'); hideLeads();
}
function settle() { wall.px = Math.round(wall.px); wall.py = Math.round(wall.py); M.anim = null; focusOn(wall.py, wall.px, true); }
function focusOn(r, c, force) { if (!force && r === M.focus.r && c === M.focus.c) return; M.focus = { r, c }; if (G.mode !== 'pick') return; if (!wall.fast) A.tick(c + r * 3); tTicket = .06; tLead = .5; hideLeads(); }
function move(dt) {
  if (M.anim) { const a = M.anim; a.t += dt * 1000; const k = Math.min(1, a.t / a.ms); if (a.run) a.run(k); else { const f = a.f(k); wall.px = a.c0 + (a.c1 - a.c0) * f; wall.py = a.r0 + (a.r1 - a.r0) * f; } if (k >= 1) { M.anim = null; if (a.done) a.done(); else settle(); } }
  else if (G.mode === 'title') { wall.px += dt * .28; wall.py += dt * .05; }
  else if (!M.drag) { wall.px += M.vx * dt; wall.py += M.vy * dt; const fr = Math.pow(.04, dt); M.vx *= fr; M.vy *= fr; M.wheel -= dt; if (M.wheel <= 0) { const s = Math.min(1, dt * 9), qx = Math.round(wall.px + M.vx * .12), qy = Math.round(wall.py + M.vy * .12); if (Math.abs(M.vx) < 2.4) { wall.px += (qx - wall.px) * s; if (Math.abs(M.vx) < .5) M.vx = 0; } if (Math.abs(M.vy) < 2.4) { wall.py += (qy - wall.py) * s; if (Math.abs(M.vy) < .5) M.vy = 0; } } }
  if (!M.anim?.spin) wall.fast = Math.abs(M.vx) > 13 || !!M.anim?.travel && M.anim.mid; if (G.mode === 'pick' && !M.anim?.travel) focusOn(Math.round(wall.py), Math.round(wall.px));
}

// ---------- a round of the game ----------
function counts() { G.left = [1]; const T = E.log10(G.total); const p = { hero: G.path?.hero, steps: [] }; if (!G.path) return; const S = G.picks - 1; for (let i = 0; i < picked(); i++) { const q = { hero: G.path.hero, steps: G.path.steps.slice(0, i) }, st = E.stateOf(q), n = E.ways(G.diet, st.k, st.form, st.mask, S - i); G.left.push(Math.max(0, E.log10(n || 1n)) / T); } }
function begin() {
  A.wake(); A.music(save.sound); G.mode = 'pick'; G.path = null; G.guide = null; G.hist = []; G.total = E.totalDishes(G.diet, G.picks - 1); G.w = E.pantryWall(G.diet, Math.floor(Math.random() * 1e9)); V.stageT = 0; V.revealT = 0; stage.g.visible = V.stage > .02; wall.dim = 0;
  wall.setWing(G.w, glazeAt(0)); wall.px = 0; wall.py = 0; const t = E.randomPick(G.w); wall.px = t.c; wall.py = t.r; show('pick'); counts(); buildRail(); hud(); settle(); Dv.address();
}
function hud() {
  const S = G.picks, n = picked() + 1, o = G.path ? E.optionsAt(G.diet, G.path, S - 1 - steps()) : null; G.opt = o; const ahead = o ? o.ahead : G.total; countTo(ahead);
  const hero = G.path ? E.describe(G.path.hero, 0).name : ''; $('#ask').textContent = !G.path ? `Pick ${n} of ${S}: what will you start with?` : `Pick ${n} of ${S}: ${n === 2 ? `what happens to the ${hero.charAt(0).toLowerCase() === hero.charAt(0) ? hero : hero}?` : n === S ? 'one last move before it is served' : 'and then?'}`;
  if (G.guide) $('#ask').textContent = `Pick ${n} of ${S}: your path is the lit one.`;
  $('#words').innerHTML = `<b>${words(ahead)}</b> dishes still possible<span class="cmp">, ${E.comparison(ahead)}</span>.`;
  const foods = o ? new Set(o.rows.flatMap(r => r.foods)).size : FOODS.filter(b => E.canStart(b) && E.dietAllows(G.diet, b)).length;
  $('#mn').innerHTML = o ? `On this wall: <b>${o.rows.length}</b> techniques, <b>${foods}</b> partner foods, <b>${commas(o.choices)}</b> choices.` : `On this wall: <b>${foods}</b> foods in <b>${commas(E.pantrySize(G.diet))}</b> forms.`;
  const mask = o ? o.mask : 4095, open = FAMILIES.filter((f, i) => (mask >> i) & 1).length; $('#shelves').innerHTML = FAMILIES.map((f, i) => `<i class="${(mask >> i) & 1 ? '' : 'shut'}" style="--c:${f.color}" title="${f.name}: ${(mask >> i) & 1 ? 'open' : 'closed by your choices'}"></i>`).join('') + `<span>${open} of 12<span class="lg"> flavour shelves</span> open</span>`;
  $('#back').disabled = !G.hist.length; dirty = true; save.now = G.path ? JSON.parse(JSON.stringify({ diet: G.diet, picks: G.picks, path: G.path })) : null; keep(); measure();
}
const fit = (n, px, room) => Math.max(.3, Math.min(1, room / (n * px * .54)));
let cFrom = 0, cTo = 0n, cShow = '', cT = 1;
function countTo(n) { cTo = BigInt(n); cFrom = cShow ? cShow.length : 0; cT = 0; }
function countTick(dt) {
  if (cT >= 1) return; cT = Math.min(1, cT + dt / (calm || still ? .001 : 1.1)); const s = cTo.toString(), L0 = Math.max(cFrom, s.length), L = Math.round(s.length + (L0 - s.length) * Math.pow(1 - cT, 2)), fixed = Math.floor(cT * s.length); let t = ''; for (let i = 0; i < L; i++) t += cT >= 1 || (i < fixed && L === s.length) ? s[i] : String(Math.floor(Math.random() * 9) + (i ? 0 : 1)); cShow = t;
  const c = t.replace(/\B(?=(\d{3})+(?!\d))/g, ','), e = $('#count'); e.textContent = c; e.style.setProperty('--fs', fit(c.length, V.side ? 22 : V.narrow ? V.H < 741 ? 24 : 26 : 46, V.room || Math.min(1000, V.W - 300)));
}
function commit() {
  if (G.mode !== 'pick' || M.anim) return; const f = M.focus, d = wall.dataAt(f.r, f.c); A.wake(); A.choose(picked()); fly(f, d); const before = G.opt ? G.opt.ahead : G.total, mask0 = G.opt ? G.opt.mask : 4095;
  if (!onGuide(d)) G.guide = null; G.hist.push(here()); if (!G.path) G.path = { hero: { b: d.b, e: d.e }, steps: [] }; else { G.path.steps.push({ p: d.p, b: d.b, e: d.e }); learn('procs', d.p); } learn('foods', d.b); keep();
  hideLeads(); if (picked() >= G.picks) return serve(); nextWing(); const o = G.opt, shut = FAMILIES.filter((q, i) => (mask0 >> i) & 1 && !((o.mask >> i) & 1)).map(q => q.name.toLowerCase());
  const gone = 100 - Number(o.ahead * 10000000000n / before) / 1e8; toast(`${shut.length ? `${cap(E.foodName(FOODS[d.b], E.unpackForm(FOODS[d.b], d.k, d.e).v))} closed ${shut.length === 1 ? 'a shelf' : shut.length + ' shelves'}: ${shut.join(', ')}. ` : 'No shelves closed. '}${gone > 99.9999 ? 'More than 99.9999' : gone.toFixed(gone > 99 ? 4 : 1)}% of the dishes are gone. <b>${words(o.ahead)}</b> remain.`);
}
function nextWing() {
  const w = E.stepWall(G.diet, G.path, G.picks - 1 - steps(), Math.floor(Math.random() * 1e9)); G.w = w; const gz = glazeAt(picked()), edge = Math.ceil(wall.px + V.vx) + 1, to = edge + Math.ceil(V.vx) + 3; wall.addWing(w, gz, edge); $('#ticket').classList.add('busy'); counts(); buildRail(); hud(); tint(gz);
  const c0 = wall.px, r0 = wall.py; let r1 = Math.round(wall.py); const gd = guided(w, r1); if (gd) { r1 = gd.r; wall.override(r1, to, gd.d); } const a = { travel: 1, t: 0, ms: calm || still ? 1 : 1500, run(k) { const q = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; wall.px = c0 + (to - c0) * q; wall.py = r0 + (r1 - r0) * q; a.mid = k > .3 && k < .62; }, done() { wall.fast = false; wall.onlyWing(w); wall.clearEdits(r1 + ',' + to); settle(); } }; M.anim = a;
}
function goBack(n = 1) {
  if (!G.hist.length || (M.anim && !M.anim.spin)) return; A.back(); let h; while (n-- > 0 && G.hist.length) h = G.hist.pop(); const cur = G.w, gz0 = glazeAt(picked()), wasDone = G.mode === 'done'; G.path = h.path; G.w = h.w; G.mode = 'pick'; const gz = glazeAt(picked()); hideLeads(); $('#ticket').classList.add('busy');
  if (wasDone) { V.stageT = 0; V.revealT = 0; wall.setWing(h.w, gz); wall.px = h.c; wall.py = h.r; show('pick'); counts(); buildRail(); hud(); tint(gz); wall.override(h.r, h.c, h.d); settle(); return; }
  const K = Math.ceil(V.vx) * 2 + 4, px = Math.round(wall.px), py = Math.round(wall.py); wall.segs = []; wall.edits?.clear(); wall.addWing(h.w, gz, -1e9); wall.addWing(cur, gz0, h.c + Math.ceil(V.vx) + 2, px - (h.c + K), py - h.r); wall.reset(); wall.override(h.r, h.c, h.d); const from = h.c + K; wall.px = from; wall.py = h.r; counts(); buildRail(); hud(); tint(gz);
  const a = { travel: 1, t: 0, ms: calm || still ? 1 : 1100, run(k) { const q = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; wall.px = from + (h.c - from) * q; a.mid = k > .3 && k < .6; }, done() { wall.fast = false; wall.onlyWing(h.w); settle(); } }; M.anim = a;
}
function carry() { // pick up an unfinished plate, with every earlier wall ready behind it
  const now = save.now; if (!now) return begin(); try {
    A.wake(); A.music(save.sound); G.diet = now.diet; G.picks = now.picks; const P = now.path, S = G.picks - 1, all = pathSteps(P), hist = []; all.forEach((d, i) => { const path = i ? { hero: P.hero, steps: P.steps.slice(0, i - 1) } : null, w = i ? E.stepWall(G.diet, path, S - (i - 1), 100 + i) : E.pantryWall(G.diet, 100), r = w.rows.findIndex(x => (d.p === undefined ? x.p === undefined : x.p === d.p) && x.foods.includes(d.b)); if (r >= 0) hist.push({ w, r, c: 0, d, path }); });
    G.guide = null; G.path = P; G.hist = hist.length === all.length ? hist : []; G.total = E.totalDishes(G.diet, S); G.w = E.stepWall(G.diet, P, S - P.steps.length, Math.floor(Math.random() * 1e9)); G.mode = 'pick'; V.stageT = V.revealT = 0; wall.dim = 0; const gz = glazeAt(picked()), t = E.randomPick(G.w); wall.setWing(G.w, gz); wall.px = t.c; wall.py = t.r; show('pick'); counts(); buildRail(); hud(); tint(gz); settle();
  } catch { save.now = null; keep(); begin(); }
}
function finishForMe() { if (G.mode !== 'pick' || M.anim) return; A.wake(); jump(G.path ? E.finishRandomly(G.diet, G.path, G.picks - 1) : E.randomPath(G.diet, G.picks - 1)); }
const here = () => { const f = M.focus; return { w: G.w, r: f.r, c: f.c, d: wall.dataAt(f.r, f.c), path: G.path && { hero: G.path.hero, steps: [...G.path.steps] } }; };
// Go straight to a dish, but remember this wall so there is a way back.
function jump(p) { const h = G.hist.length === picked() ? [...G.hist, here()] : []; openDish(p, h); }
function openDish(p, hist = []) { G.hist = hist; G.guide = null; G.path = p; G.picks = p.steps.length + 1; G.mode = 'pick'; G.total = E.totalDishes(G.diet, G.picks - 1); for (const s of p.steps) { learn('procs', s.p); learn('foods', s.b); } learn('foods', p.hero.b); serve(); }

// ---------- serving ----------
function serve() {
  G.mode = 'done'; M.anim = null; wall.fast = false; const p = G.path; G.name = stage.set(p); G.room = E.roomOf(p); learn('forms', G.name.form); save.plates++; keep(); hideLeads(); counts(); buildRail(); countTo(1n); show('done'); $('#menu').classList.remove('in');
  const gz = glazeAt(picked()); wall.setWing(E.pathWall(p), gz); wall.px = 0; wall.py = 1; M.focus = { r: 1e6, c: 1e6 }; tint(gz); stage.front.material.color.set(gz); stage.g.visible = true; V.stageT = 1; V.reveal = 0; V.revealT = 0; clearTimeout(serve.t); clearTimeout(serve.u); menu();
  const go = () => { V.revealT = 1; A.lid(); A.tune([p.hero.b, ...p.steps.map(s => s.b * 3 + s.p)].concat([Number(G.room % 7n)])); serve.u = setTimeout(() => { $('#menu').classList.add('in'); }, calm || still ? 0 : 750); }; if (still) { V.stage = 1; V.reveal = 1; go(); } else serve.t = setTimeout(go, calm ? 100 : 1500);
  save.now = null; keep(); Dv.address('#room-' + G.room);
}
function menu() {
  const p = G.path, n = G.name, t = E.tastingNote(p), more = E.optionsAt(G.diet, p, 1).ahead || E.optionsAt('all', p, 1).ahead, R = E.recipe(p), saved = save.book.includes(String(G.room));
  $('#menu').innerHTML = `<div class="scroll"><h2>${esc(n.title)}</h2><p class="withs">${esc(cap(n.withs))}</p><p class="taste">${esc(t.line)}</p>
    <div class="bars">${TASTES.map((x, i) => `<div><span>${x}</span><i><b style="width:${Math.round(n.taste[i] / 5 * 100)}%;background:${['#d9628a', '#e0b61e', '#5b93a6', '#6b5a34', '#a8402c', '#d3a24a', '#d8261c'][i]}"></b></i></div>`).join('')}</div><p class="tip">${esc(t.tip)}</p>
    <h3>How you got here</h3><ol>${R.map((s, i) => `<li><canvas width="88" height="88" data-i="${i}"></canvas><div><b>${esc(s.text)}</b><small>${esc(cap(s.detail))}</small>${s.note ? `<p>${esc(s.note)}</p>` : ''}</div></li>`).join('')}</ol>
    <h3>Room ${G.room.toString().length > 12 ? 'number' : ''}</h3><p class="room">${commas(G.room)}</p><p class="tiny">This number is the whole recipe. Type it in on any copy of the game and the same plate comes back.</p>
    <div class="next"><button data-a="prev">Room before</button><button data-a="nextr">Room after</button><button data-a="copy">Copy number</button>${Dv.web ? '<button data-a="share">Send a link</button>' : ''}</div></div>
    <div class="acts"><button class="go" data-a="more">Keep cooking</button><button data-a="save" ${saved ? 'disabled' : ''}>${saved ? 'In your cookbook' : 'Save to cookbook'}</button>${G.hist.length ? `<button data-a="undo">${G.hist.length === picked() ? 'Change the last pick' : 'Back to the wall'}</button>` : ''}<button data-a="new">New dish</button><p>One dish is on the plate, but it is never the end: one more pick opens <b>${words(more)}</b> others.</p></div>`;
  R.forEach((s, i) => { thumbJobs.push(() => { const c = $(`#menu canvas[data-i="${i}"]`); if (!c) return; const q = i ? { ...p.steps[i - 1] } : p.hero; c.getContext('2d').drawImage(thumbs.food(q, i, 176), 0, 0, 88, 88); }); });
}
const thumbJobs = [];
function menuAct(a) {
  if (a === 'more') { A.choose(3); const p = G.path; G.picks = p.steps.length + 2; if (G.hist.length !== picked()) G.hist = []; G.guide = null; V.stageT = 0; V.revealT = 0; G.mode = 'pick'; if (E.optionsAt(G.diet, p, 1).ahead === 0n) { G.diet = 'all'; } G.total = E.totalDishes(G.diet, G.picks - 1); G.w = E.stepWall(G.diet, p, 1, Math.floor(Math.random() * 1e9)); const gz = glazeAt(picked()); wall.setWing(G.w, gz); const t = E.randomPick(G.w); wall.px = t.c; wall.py = t.r; show('pick'); counts(); buildRail(); hud(); tint(gz); settle(); }
  if (a === 'save') { save.book.unshift(String(G.room)); keep(); A.choose(5); menu(); $('#menu').classList.add('in'); toast(`Saved. Your cookbook holds ${save.book.length} ${save.book.length === 1 ? 'dish' : 'dishes'} in ${bytes()}.`); badge(); }
  if (a === 'undo') goBack(); if (a === 'new') begin();
  if (a === 'prev' || a === 'nextr') { const r = G.room + (a === 'prev' ? -1n : 1n); if (r > 0n) { G.hist = []; openDish(E.pathOf(r)); } }
  if (a === 'copy') copy(String(G.room), 'Room number copied.'); if (a === 'share') Dv.share(G.name.title, '#room-' + G.room, u => copy(u, 'Link copied.'));
}
const bytes = () => { const n = save.book.reduce((s, r) => s + r.length + 3, 0); return n < 1000 ? n + ' bytes' : (n / 1000).toFixed(1) + ' KB'; };
async function copy(t, msg) { try { await navigator.clipboard.writeText(t); toast(msg); } catch { const a = el('textarea'); a.value = t; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); toast(msg); } }

// ---------- ticket: fine control over the pick ----------
function ticket() {
  const f = M.focus, d = wall.dataAt(f.r, f.c), s = E.describe(d, d.k), p = d.p === undefined ? null : PROCESSES[d.p], b = s.food, g = GROUPS[b.group], P = E.placesAt(d.k), T = $('#ticket'); T.classList.remove('busy'); T.style.setProperty('--ink', p ? ELEMENTS[p.el].ink : '#17594a');
  $('#what').innerHTML = (p ? `<em>${svg(p.icon, 26)}${esc(p.phrase)}</em> ` : '') + `<strong>${esc(cap(s.name))}</strong>`; $('#note').textContent = p ? p.note : `${FAMILIES[b.fam].name} shelf: ${FAMILIES[b.fam].hint}. This one food comes in ${commas(E.formsAt(b, d.k))} forms.`;
  setDial('v', 'Variety', b.varieties.map(x => x.name), s.v); setDial('c', 'State', g.cond, s.c); setDial('t', 'QPC'.includes(b.group) ? 'Amount' : 'Cut', g.cut, s.t); setDial('pl', 'From', PLACES.slice(0, P).map(x => x.replace(/^(a|an|the) /, '')), s.pl); $('#use').innerHTML = picked() + 1 === G.picks ? 'Choose<span class="lg"> and serve</span>' : 'Choose'; measure();
}
function dial(n, val) { const f = M.focus, d = wall.dataAt(f.r, f.c), s = E.describe(d, d.k), q = { v: s.v, c: s.c, t: s.t, pl: s.pl, [n]: val }, e = E.packForm(s.food, d.k, q.v, q.c, q.t, q.pl); wall.override(f.r, f.c, { ...d, e }); A.tick(val); ticket(); tLead = .55; hideLeads(); }

// Four dials: arrow buttons (hold to run), a swipe on the word, or the keyboard.
const D = {}, measure = () => { document.documentElement.style.setProperty('--tk', $('#ticket').offsetHeight + 'px'); Dv.fitBand(V, CH, cam.fov); dirty = true; };
for (const n of ['v', 'c', 't', 'pl']) {
  const e = el('div', 'dial', `<button class="ar" tabindex="-1">${svg('prev', 22)}</button><div class="val" role="spinbutton" tabindex="0" aria-valuemin="1"><small></small><b></b></div><button class="ar" tabindex="-1">${svg('next', 22)}</button>`), [L, V0, R] = e.children; $('#dials').append(e); D[n] = { e, L, V: V0, R, list: [], i: 0 };
  for (const [b, dir] of [[L, -1], [R, 1]]) { let t = 0; const stop = () => { clearTimeout(t); t = 0; }; b.onpointerdown = ev => { if (ev.button) return; ev.preventDefault(); A.wake(); b.setPointerCapture(ev.pointerId); nudge(n, dir); const rep = ms => { t = setTimeout(() => { nudge(n, dir); rep(105); }, ms); }; rep(420); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = stop; b.onclick = ev => { if (ev.detail === 0) nudge(n, dir); }; b.oncontextmenu = ev => ev.preventDefault(); }
  let sx = null; V0.onpointerdown = ev => { sx = ev.clientX; V0.setPointerCapture(ev.pointerId); A.wake(); }; V0.onpointermove = ev => { if (sx === null) return; const dx = ev.clientX - sx; if (Math.abs(dx) > 30) { nudge(n, dx < 0 ? 1 : -1); sx = ev.clientX; } }; V0.onpointerup = V0.onpointercancel = () => { sx = null; };
  V0.onkeydown = ev => { const k = ev.key, all = $$('#dials .val'), at = all.indexOf(V0); if (k === 'ArrowLeft' || k === 'ArrowRight') nudge(n, k === 'ArrowLeft' ? -1 : 1); else if (k === 'ArrowUp' || k === 'ArrowDown') all[mod(at + (k === 'ArrowUp' ? -1 : 1), 4)].focus(); else if (k === 'Escape') V0.blur(); else return; ev.preventDefault(); ev.stopPropagation(); };
}
function setDial(n, label, list, i) { const q = D[n]; q.list = list; q.i = i; const one = list.length < 2; q.e.classList.toggle('one', one); q.L.disabled = q.R.disabled = one; q.L.setAttribute('aria-label', `Previous ${label.toLowerCase()}`); q.R.setAttribute('aria-label', `Next ${label.toLowerCase()}`); const [sm, b] = q.V.children, t = cap(list[i]); sm.innerHTML = `${label}${one ? '' : ` <i>${i + 1} of ${list.length}</i>`}`; b.textContent = t; b.className = t.length > 14 ? 'long' : ''; Dv.fitWord(b, V.shape !== 'wide'); q.V.setAttribute('aria-label', label); q.V.setAttribute('aria-valuenow', i + 1); q.V.setAttribute('aria-valuemax', list.length); q.V.setAttribute('aria-valuetext', t); }
function nudge(n, dir) { const q = D[n]; if (G.mode !== 'pick' || M.anim?.travel || M.anim?.spin || q.list.length < 2) return; if (M.anim) settle(); dial(n, mod(q.i + dir, q.list.length)); if (!calm && !still) q.V.children[1].animate([{ transform: `translateX(${dir * 16}px)`, opacity: .1 }, { transform: 'none', opacity: 1 }], { duration: 150, easing: 'ease-out' }); }

// ---------- where this can lead ----------
function hideLeads() { leads = []; leadJob = []; leadGrow = 0; $('#leads').classList.remove('on'); $('#leads .sub').innerHTML = '&nbsp;'; }
function makeLeads() {
  if (V.side || V.narrow && V.H < 741) { tLead = -10; return; } // small screens show five paths on a button instead
  const d = wall.dataAt(M.focus.r, M.focus.c), p = G.path ? { hero: G.path.hero, steps: [...G.path.steps, { p: d.p, b: d.b, e: d.e }] } : { hero: { b: d.b, e: d.e }, steps: [] }, S = G.picks - 1, st = E.stateOf(p), n = E.ways(G.diet, st.k, st.form, st.mask, S - p.steps.length), out = [], seen = new Set(), want = n === 1n ? 1 : V.narrow ? 3 : V.H < 760 ? 3 : 4;
  for (let i = 0; i < 18 && out.length < want; i++) { const q = E.finishRandomly(G.diet, p, S), nm = E.dishName(q); if (seen.has(nm.form) && i < 14 && n > 1n) continue; seen.add(nm.form); out.push({ p: q, nm }); }
  leads = out; $('#leads h3').textContent = n === 1n ? 'This will make' : 'Where this can lead'; $('#leads .sub').innerHTML = n === 1n ? 'the finished plate' : `${out.length} of <b>${words(n)}</b> dishes`; const L = $('#leadlist'); L.innerHTML = ''; out.forEach((o, i) => { const b = el('button', 'lead', `<canvas width="200" height="200"></canvas><span>${esc(o.nm.title)}</span>`); b.title = 'See this dish now'; b.onclick = () => { A.wake(); A.choose(4); jump(o.p); }; L.append(b); leadJob.push(() => { const c = b.querySelector('canvas'); c.getContext('2d').drawImage(thumbs.dish(o.p, E.hashPath(o.p), 260), 0, 0, 200, 200); b.classList.add('in'); }); }); $('#leads').classList.add('on');
}

// ---------- five whole paths, laid out from here to the plate ----------
const peek = { mode: 'lit', sets: [], i: -1, grow: 0, lines: [], t: 0, first: 0 };
const pathSteps = q => [{ ...q.hero, k: 0 }, ...q.steps.map((s, i) => ({ ...s, k: i + 1 }))];
const same = (a, b) => a && b && a.p === b.p && a.b === b.b && a.e === b.e;
const onGuide = d => !!G.guide && same(pathSteps(G.guide)[picked()], d);
// Where a guided pick sits on a wall: its row, and the data to light there.
function guided(w, near) { const d = G.guide && pathSteps(G.guide)[picked()]; if (!d) return null; const n = w.rows.length, at = w.rows.findIndex(r => (d.p === undefined ? r.p === undefined : r.p === d.p) && r.foods.includes(d.b)); if (at < 0) return null; let off = mod(at - near, n); if (off > n / 2) off -= n; return { r: near + off, d }; }
function litPath() { const d = wall.dataAt(M.focus.r, M.focus.c); return G.path ? { hero: G.path.hero, steps: [...G.path.steps, { p: d.p, b: d.b, e: d.e }] } : { hero: { b: d.b, e: d.e }, steps: [] }; }
function openPeek() {
  if (G.mode !== 'pick' || M.anim?.travel || M.anim?.spin || $('#peek').open) return; A.wake(); A.choose(2); if (M.anim) { const a = M.anim; wall.px = a.c1; wall.py = a.r1; } settle(); document.activeElement?.blur?.();
  peek.last = picked() + 1 === G.picks; if (peek.last) peek.mode = 'any'; else if (peek.wasLast) peek.mode = 'lit'; peek.wasLast = peek.last; peek.sets = []; peek.i = -1; $('#peek').showModal(); page(1);
}
function page(dir) { if (dir < 0 && peek.i <= 0) return; peek.i += dir; if (!peek.sets[peek.i]) peek.sets[peek.i] = makeSet(); A.tick(peek.i * 2); drawSet(true); }
function makeSet() { // five that differ: another kind of dish and another next step each time
  const base = peek.mode === 'lit' ? litPath() : G.path, S = G.picks - 1, out = [], forms = new Set(), next = new Set(), from = base ? base.steps.length : 0;
  for (let t = 0; t < 70 && out.length < 5; t++) { const q = base ? E.finishRandomly(G.diet, base, S) : E.randomPath(G.diet, S), f = E.dishName(q), nx = base ? q.steps[from]?.p : FOODS[q.hero.b].fam; if (t < 30 && (forms.has(f.form) || next.has(nx))) continue; if (t < 50 && forms.has(f.form)) continue; forms.add(f.form); next.add(nx); out.push({ q, nm: f }); } return out;
}
function drawSet(fresh) {
  const set = peek.sets[peek.i], lit = peek.mode === 'lit', base = lit ? litPath() : G.path, had = base ? base.steps.length + 1 : 0, S = G.picks - 1, st = base && E.stateOf(base), n = base ? E.ways(G.diet, st.k, st.form, st.mask, S - base.steps.length) : G.total, d = wall.dataAt(M.focus.r, M.focus.c), nm = cap(E.describe(d, d.k).name), short = d.p === undefined ? nm : `${PROCESSES[d.p].phrase} ${nm}`;
  $('#pkh').textContent = 'Five paths from here'; $('#pksub').innerHTML = `${set.length} of <b>${words(n)}</b> that ${lit ? `go through <b>${esc(short)}</b>` : had ? 'are still open' : 'start anywhere in the kitchen'}`; $$('#pktabs button').forEach(b => { const on = b.dataset.m === peek.mode; b.setAttribute('aria-pressed', on); b.disabled = peek.last && b.dataset.m === 'lit'; }); $('#pkn').textContent = `Set ${peek.i + 1}`; $('#pkprev').disabled = peek.i === 0;
  const P = $('#peek'), cols = G.picks - had; P.style.setProperty('--cols', cols); P.classList.toggle('many', cols > 5); const T = $('#trunk'); T.innerHTML = ''; const done = base ? pathSteps(base) : [];
  if (!done.length) T.append(el('div', 'tk', `<span class="door">${svg('shelf', 30)}</span><p><b>The whole pantry</b>Pick 1 is open</p>`)); done.forEach((s, i) => { const e = el('div', 'tk' + (lit && i === done.length - 1 ? ' lit' : ''), `<canvas width="112" height="112"></canvas><p><b>${i ? esc(PROCESSES[s.p].phrase) : 'Start with'}</b>${esc(cap(E.describe(s, i).name))}</p>`); T.append(e); thumbJobs.push(() => e.querySelector('canvas').getContext('2d').drawImage(thumbs.food(s, i, 176), 0, 0, 112, 112)); });
  const L = $('#pks'); L.innerHTML = ''; set.forEach(({ q, nm }, i) => { const row = el('li', 'pr'), all = pathSteps(q).slice(had); row.style.setProperty('--i', i); row.innerHTML = `<div class="strip">${all.map((s, k) => { const p = s.p === undefined ? null : PROCESSES[s.p]; return `<div class="ps" style="--k:${k};--el:${p ? ELEMENTS[p.el].ink : '#17594a'}"><span class="pic"><canvas width="128" height="128"></canvas>${p ? `<em>${svg(p.icon, 17)}</em>` : ''}</span><p><b>${p ? esc(p.phrase) : 'Start with'}</b>${esc(cap(E.describe(s, s.k).name))}</p></div>`; }).join('')}<div class="ps end" style="--k:${all.length}"><span class="pic"><canvas width="220" height="220"></canvas></span></div></div><div class="who"><h3>${esc(nm.title)}</h3><p class="via">${all.map(s => s.p === undefined ? esc(cap(FOODS[s.b].name)) : esc(PROCESSES[s.p].past)).map((x, k) => k ? x : cap(x)).join(', ')}</p><div class="btns"><button class="go" data-walk="${i}">Walk it</button><button data-serve="${i}">Serve it now</button></div></div>`;
    L.append(row); const cv = [...row.querySelectorAll('canvas')]; all.forEach((s, k) => thumbJobs.push(() => cv[k].getContext('2d').drawImage(thumbs.food(s, s.k, 176), 0, 0, 128, 128))); thumbJobs.push(() => { cv[all.length].getContext('2d').drawImage(thumbs.dish(q, E.hashPath(q), 260), 0, 0, 220, 220); }); });
  if (fresh) { peek.grow = calm || still ? 1 : 0; $('#pkbody').scrollTop = 0; } peek.first = 2; wire();
}
function wire() { // thread each path through the middle of its pictures
  const box = $('#pkin').getBoundingClientRect(), at = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top, r.width / 2]; }, tk = $$('#trunk canvas, #trunk .door'), root = at(tk[tk.length - 1]), rows = $$('#pks .pr'), H = $('#pkin').scrollHeight, W = box.width, slim = V.W < 860; peek.W = W; peek.H = H;
  const bez = (o, a, b, c, d, n = 26) => { for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]); } };
  const start = (o, y, x) => { if (slim) { const g = 9; bez(o, root, [g, root[1] + 34], [g, root[1] + 34], [g, Math.max(root[1] + 40, y - 40)]); bez(o, o[o.length - 1], [g, y - 6], [g, y], [x, y]); } else bez(o, root, [root[0] + (x - root[0]) * .5, root[1]], [root[0] + (x - root[0]) * .4, y], [x, y], 40); };
  peek.lines = rows.map(r => { const s = [...r.querySelectorAll('.pic')].map(at), o = [[root[0], root[1]]]; start(o, s[0][1], s[0][0]); for (let i = 1; i < s.length; i++) bez(o, s[i - 1], [(s[i - 1][0] + s[i][0]) / 2, s[i - 1][1] + 9], [(s[i - 1][0] + s[i][0]) / 2, s[i][1] - 9], s[i], 18); return o; });
  peek.haze = slim ? [] : [...Array(64)].map((_, i) => { const y = (((i * .6180339) % 1) * 1.16 - .08) * H, y2 = y + Math.sin(i * 4.1) * 60, o = [[root[0], root[1]]]; bez(o, root, [root[0] + 170, root[1]], [root[0] + 130, y], [W * .42, y], 24); bez(o, o[o.length - 1], [W * .6, y], [W * .72, y2], [W + 20, y2], 18); return o; });
}
function peekFrame(dt) {
  const cv = $('#pkcv'), d = Math.min(2, devicePixelRatio || 1), { W, H } = peek; if (!W) return; if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); cv.style.height = H + 'px'; } if (!calm) peek.t += dt; peek.grow = Math.min(1, peek.grow + dt / 1.5); const x = cv.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); x.lineCap = x.lineJoin = 'round';
  const line = (o, k) => { const n = Math.max(1, Math.floor((o.length - 1) * k)); x.beginPath(); x.moveTo(o[0][0], o[0][1]); for (let i = 1; i <= n; i++) x.lineTo(o[i][0], o[i][1]); x.stroke(); }; const g = 1 - Math.pow(1 - peek.grow, 2);
  x.lineWidth = .8; peek.haze.forEach((o, i) => { x.strokeStyle = i % 3 ? 'rgba(236,196,120,.13)' : 'rgba(247,248,243,.13)'; line(o, g); });
  peek.lines.forEach((o, i) => { const k = Math.max(0, Math.min(1, peek.grow * 1.5 - i * .11)); if (k <= 0) return; x.strokeStyle = 'rgba(217,171,82,.28)'; x.lineWidth = 7; line(o, k); x.strokeStyle = '#e9c069'; x.lineWidth = 2.2; line(o, k); if (k === 1 && !calm) { const t = (peek.t * .2 + i * .37) % 1, p = o[Math.floor(t * (o.length - 1))]; x.fillStyle = '#fff6dc'; x.beginPath(); x.arc(p[0], p[1], 3.4, 0, 7); x.fill(); } });
}
function walk(q) { // light this path's alcoves, wall after wall
  const lit = peek.mode === 'lit'; $('#peek').close(); G.guide = q; A.choose(picked()); if (lit) return commit(); hud(); const g = guided(G.w, Math.round(wall.py)); if (!g) return; const c = Math.round(wall.px) + 7; wall.override(g.r, c, g.d); glide(g.r, c, 1100);
}
$('#pktabs').onclick = e => { const m = e.target.closest('button:not(:disabled)')?.dataset.m; if (m && m !== peek.mode) { peek.mode = m; peek.sets = []; peek.i = -1; page(1); } };
$('#pks').onclick = e => { const w = e.target.closest('[data-walk]'), s = e.target.closest('[data-serve]'), end = e.target.closest('.end'), row = e.target.closest('.pr'); if (!row) return; const q = peek.sets[peek.i][[...row.parentNode.children].indexOf(row)].q; if (w) walk(q); else if (s || end) { $('#peek').close(); A.choose(4); jump(q); } };
addEventListener('keydown', e => { // caught at the window, so it works wherever the focus is
  if (!$('#peek').open || e.metaKey || e.ctrlKey || e.altKey) return; const b = $$('#pks .go'), at = b.indexOf(document.activeElement); if (e.key === 'ArrowRight') page(1); else if (e.key === 'ArrowLeft') page(-1); else if (e.key === 'ArrowDown') b[(at + 1) % b.length]?.focus(); else if (e.key === 'ArrowUp') b[(at + b.length - (at < 0 ? 0 : 1)) % b.length]?.focus(); else if (e.key === 'p' || e.key === 'P') $('#peek').close(); else return; e.preventDefault(); e.stopPropagation(); }, true);
$('#pktabs').innerHTML = '<button data-m="lit">Through the lit alcove</button><button data-m="any">Through any alcove</button>'; $('#pkprev').innerHTML = svg('prev', 24); $('#pknext').innerHTML = svg('next', 24); $('#pkx').innerHTML = svg('x', 22) + '<span>Close</span>'; $('#bPeek').innerHTML = svg('paths', 20) + '<span><i>See </i>5 paths</span>'; $('#pkprev').onclick = () => page(-1); $('#pknext').onclick = () => page(1); $('#pkx').onclick = () => $('#peek').close(); $('#bPeek').onclick = openPeek;

// ---------- rail ----------
let stops = [];
function buildRail() {
  const R = $('#stations'), n = G.picks; R.innerHTML = ''; const sz = Math.min(118, (V.room ? $('#rail').clientWidth - 12 : V.W - 52) / (n + 1)); R.className = sz < (V.room ? 46 : 88) ? 'tight' : ''; R.style.setProperty('--w', sz + 'px'); R.style.setProperty('--d', Math.max(10, Math.min(V.side ? 32 : V.narrow ? V.H < 741 ? 38 : 42 : 58, sz - 5)) + 'px'); for (let i = 0; i <= n; i++) { const done = i < picked(), now = i === picked() && G.mode === 'pick', last = i === n, s = el(done && G.hist.length > i ? 'button' : 'div', 'st' + (done ? ' done' : '') + (now ? ' now' : '') + (last ? ' plate' : '')); let lab = '', sub = '';
    if (done) { const k = i, pk = i ? G.path.steps[i - 1] : G.path.hero; s.append(el('canvas')); const c = s.firstChild; c.width = c.height = 112; thumbJobs.push(() => c.getContext('2d').drawImage(thumbs.food(pk, k, 176), 0, 0, 112, 112)); lab = i ? PROCESSES[pk.p].phrase : 'Start with'; sub = E.describe(pk, k).name; if (s.tagName === 'BUTTON') { s.title = 'Go back to this pick'; s.onclick = () => goBack(G.hist.length - i); } }
    else if (last) { s.append(el('span', 'dot', svg('mould', 26))); lab = G.mode === 'done' ? 'Served' : 'Plate'; } else { s.append(el('span', 'dot', String(i + 1))); lab = now ? 'Choosing now' : ''; }
    s.append(el('span', 'lb', `<b>${esc(lab)}</b>${sub ? esc(cap(sub)) : ''}`)); if (last && G.mode === 'done') s.classList.add('done'); R.append(s); } layoutRail();
}
function layoutRail() { const R = $('#rail').getBoundingClientRect(); stops = [...document.querySelectorAll('#stations .st')].map(s => { const b = s.firstChild.getBoundingClientRect(); return b.left + b.width / 2 - R.left; }); V.rail = R; }
function fly(f, d) { if (calm || still) return; const p = screen(f.r, f.c), c = thumbs.food(d, d.k, 176), i = picked(), st = document.querySelectorAll('#stations .st')[i]; if (!st) return; const b = st.firstChild.getBoundingClientRect(), e = el('canvas', 'fly'); e.width = e.height = c.width; e.getContext('2d').drawImage(c, 0, 0); document.body.append(e); const s0 = V.cell * .85, s1 = 58; e.animate([{ transform: `translate(${p.x - s0 / 2}px,${p.y - s0 / 2}px) scale(1)`, width: s0 + 'px', height: s0 + 'px' }, { transform: `translate(${(p.x + b.left) / 2 - s0 / 2}px,${p.y - 90}px) scale(1.05)`, width: s0 + 'px', height: s0 + 'px', offset: .35 }, { transform: `translate(${b.left + b.width / 2 - s1 / 2}px,${b.top + b.height / 2 - s1 / 2}px) scale(1)`, width: s1 + 'px', height: s1 + 'px' }], { duration: 900, easing: 'cubic-bezier(.5,.1,.3,1)' }).onfinish = () => e.remove(); }

// ---------- row signs ----------
const signs = [];
function rowSigns() {
  const box = $('#rows'); if (G.mode !== 'pick' || V.stage > .3) { box.style.opacity = 0; return; } box.style.opacity = M.anim?.spin || M.anim?.travel ? 0 : 1; const r0 = Math.round(wall.py) - 2; for (let i = 0; i < 5; i++) { let s = signs[i]; if (!s) { s = signs[i] = el('div', 'sign'); box.append(s); } const r = r0 + i, row = G.w.row(r), k = (row.p ?? 'f' + row.fam) + '|' + G.w.k; const y = screen(r, wall.px, 1.35).y; s.style.transform = `translateY(${y.toFixed(1)}px) translateY(-50%)`; const on = y > V.top0 && y < V.H - V.bot0; s.style.opacity = on ? (r === M.focus.r ? 1 : .82) : 0; s.classList.toggle('on', r === M.focus.r); if (s.k !== k) { s.k = k; if (row.p === undefined) { const f = FAMILIES[row.fam]; s.style.setProperty('--ink', '#17594a'); s.innerHTML = `<i style="background:${f.color}"></i><span>${f.name}</span>`; } else { const p = PROCESSES[row.p]; s.style.setProperty('--ink', ELEMENTS[p.el].ink); s.innerHTML = `${svg(p.icon, 22)}<span>${esc(p.phrase)}</span>`; } } } }

// ---------- panels ----------
const show = m => { document.activeElement?.blur?.(); document.body.dataset.mode = m; dirty = true; measure(); setTimeout(() => { layoutRail(); measure(); }, 30); if (m !== 'title') Dv.entered(); };
const tint = c => document.documentElement.style.setProperty('--glaze', c);
let toastT; function toast(h) { const t = $('#toast'); t.innerHTML = h; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 5200); }
const badge = () => { $('#nbook').textContent = save.book.length || ''; };
function openBook() {
  const d = $('#dlg'), L = E.FORMS.filter(f => f.serve).length; d.className = 'wide'; d.innerHTML = `<header><h2>Cookbook</h2><button class="x" aria-label="Close">${svg('back', 20)}Close</button></header><p class="lead">${save.book.length ? `${save.book.length} saved ${save.book.length === 1 ? 'dish' : 'dishes'}, stored as room numbers in ${bytes()}. The pictures are redrawn each time you look.` : 'Nothing saved yet. When a dish is served, choose “Save to cookbook”.'}</p><div class="grid"></div>
    <h3>What you have met so far</h3><table><tr><th>Plates served</th><td>${commas(save.plates)}</td></tr><tr><th>Foods used</th><td>${save.foods.length} of ${FOODS.length}</td></tr><tr><th>Techniques used</th><td>${save.procs.length} of ${PROCESSES.length}</td></tr><tr><th>Kinds of dish made</th><td>${save.forms.length} of ${L}</td></tr></table>`;
  const g = d.querySelector('.grid'), jobs = []; save.book.forEach(r => { const p = E.pathOf(r); if (!p) return; const n = E.dishName(p), c = el('div', 'card', `<button class="see"><canvas width="220" height="220"></canvas><b>${esc(n.title)}</b><small>${esc(cap(n.withs))}</small></button><button class="rm">Remove</button>`); c.querySelector('.see').onclick = () => { d.close(); A.wake(); G.hist = []; openDish(p); }; c.querySelector('.rm').onclick = () => { save.book = save.book.filter(x => x !== r); keep(); badge(); openBook(); }; g.append(c); jobs.push(() => c.querySelector('canvas').getContext('2d').drawImage(thumbs.dish(p, E.hashPath(p), 260), 0, 0, 220, 220)); }); thumbJobs.unshift(...jobs); if (!d.open) d.showModal(); d.querySelector('.x').onclick = () => d.close();
}
function openVisit() {
  const d = $('#dlg'); d.className = ''; d.innerHTML = `<header><h2>Visit a room</h2><button class="x" aria-label="Close">${svg('back', 20)}Close</button></header><p class="lead">Every counting number is a dish, and every dish has exactly one number. Type any number up to 300 digits.</p><form><label for="rn">Room number</label><textarea id="rn" rows="4" inputmode="numeric" spellcheck="false" placeholder="For example 1729"></textarea><p class="err" role="alert"></p><div class="btns"><button class="go">Open the door</button><button type="button" class="rnd">Make up a number for me</button></div></form>`; if (!d.open) d.showModal(); d.querySelector('.x').onclick = () => d.close(); const ta = d.querySelector('textarea'), er = d.querySelector('.err'); ta.focus();
  d.querySelector('.rnd').onclick = () => { const n = 6 + Math.floor(Math.random() * 60); let s = String(1 + Math.floor(Math.random() * 9)); while (s.length < n) s += Math.floor(Math.random() * 10); ta.value = commas(s); er.textContent = ''; };
  d.querySelector('form').onsubmit = e => { e.preventDefault(); const s = ta.value.replace(/[\s,._]/g, ''); if (!/^\d+$/.test(s) || BigInt(s) < 1n) { er.textContent = 'Use digits only, starting from 1.'; return; } if (s.length > 300) { er.textContent = `That has ${s.length} digits. The lift stops at 300.`; return; } let p = null; try { p = E.pathOf(BigInt(s)); } catch { /* handled below */ } if (!p) { er.textContent = 'That room is past the last floor this copy can reach. Try a shorter number.'; return; } d.close(); A.wake(); A.music(save.sound); G.hist = []; openDish(p); };
}
function openHelp() {
  const d = $('#dlg'); d.className = 'wide'; const ex = [['Tomato', ['Roast', 'Simmer'], ['with basil', 'with cream', 'with rice']], ['Mango', ['Roast', 'Simmer'], ['with basil', 'with cream', 'with rice']]]; let n = 0; const tree = ex.map(([h, P, Q]) => P.map(p => Q.map(q => `<tr><td>${++n}</td><td>${h}</td><td>${p}</td><td>${q}</td></tr>`).join('')).join('')).join(''), T = E.totalDishes('all', 4);
  d.innerHTML = `<header><h2>How it works</h2><button class="x" aria-label="Close">${svg('back', 20)}Close</button></header>
  <h3>Play</h3><table class="keys"><tr><th><span class="kb">Drag, scroll or arrow keys</span><span class="tp">Drag</span></th><td>Move along the wall. Rows are techniques, columns are foods.</td></tr><tr><th><span class="kb">Space</span><span class="tp">Spin</span></th><td>Spin to a random alcove</td></tr><tr><th><span class="kb">Enter, or click</span><span class="tp">Tap</span> the lit alcove</th><td>Choose it and walk right to the next wall</td></tr><tr><th><span class="kb">Backspace, or a past pick below</span><span class="tp">Back, or tap a past pick below</span></th><td>Go back</td></tr><tr><th>Arrows on the ticket</th><td>Change the variety, state, cut or place of the food. Hold an arrow to run through, or swipe the word.<span class="kb"> On a keyboard, press 1 to 4, then the left and right keys</span></td></tr><tr><th><span class="kb">P, or </span>See 5 paths</th><td>Lay out five whole pathways, from here to the plate. Walk one, or serve it at once</td></tr><tr class="kb"><th>Slash key</th><td>Search for a food</td></tr></table>
  <h3>A kitchen with 12 dishes</h3><p>Start small. Two foods, two techniques, three partners. That is 2 × 2 × 3 = 12 dishes, and you can number them.</p><div class="scrollx"><table class="mini"><tr><th>Room</th><th>Start</th><th>Technique</th><th>Partner</th></tr>${tree}</table></div>
  <p>Nobody has to store 12 recipes. Say “room 8” and you can work it out: rooms 7 to 12 start with mango, rooms 7 to 9 are roasted, and the second of those is with cream.</p>
  <h3>The same kitchen, larger</h3><p>This one has ${FOODS.length} foods. Each comes in several varieties, states, cuts and places, which gives ${commas(E.pantrySize('all'))} starting ingredients. There are ${PROCESSES.length} techniques. With one ingredient and four techniques there are ${commas(T)} dishes, ${E.comparison(T)}.</p><p>The numbering trick still works. Dishes with one technique come first, then two, then three, without end. So room 1, room 2, room 3 and so on never runs out, and no dish is missed. David Hilbert’s hotel had infinitely many rooms, and this is its kitchen.</p>
  <h3>Why choices shrink but never reach zero</h3><p>Each food sits on one of 12 flavour shelves. Some pairs clash, so picking fruit closes the sea and pungent shelves. Later walls also offer fewer places of origin. The staples shelf (water, salt, flour, oil) clashes with nothing, so there is always a way on. When a dish is served you can keep cooking, and the count opens up again.</p><p>The clashes are this game’s rules, not laws. Real cooks break them all the time.</p>
  <h3>What is real and what is not</h3><p>The food science on each ticket is real. The dishes are combinations, and nobody has tasted most of them. Treat a plate as an idea, not a tested or safe recipe, and check allergies, cooking temperatures and preserving rules before you make one.</p>`; if (!d.open) d.showModal(); d.querySelector('.x').onclick = () => d.close(); d.scrollTop = 0;
}

// ---------- search ----------
const box = $('#search'), hits = $('#hits');
function search() {
  const q = box.value.trim().toLowerCase(); hits.innerHTML = ''; if (!q || G.mode !== 'pick') { hits.hidden = true; return; } const list = []; const ok = b => { for (let i = 0; i < G.w.rows.length; i++) { const r = mod(Math.round(wall.py) + i, G.w.rows.length); if (G.w.rows[r].foods.includes(b)) return Math.round(wall.py) + i; } return null; };
  for (const b of FOODS) { const vi = b.varieties.findIndex(v => (v.name + ' ' + b.name).toLowerCase().includes(q)), nm = b.name.toLowerCase(); if (nm.startsWith(q)) list.push([0, b, -1]); else if (nm.includes(q)) list.push([1, b, -1]); else if (vi >= 0) list.push([2, b, vi]); } if (G.path) for (const p of PROCESSES) if (p.phrase.toLowerCase().includes(q)) { const r = G.w.rows.findIndex(x => x.p === p.id); if (r >= 0) list.push([.5, p, 'p', r]); }
  list.sort((a, b) => a[0] - b[0]); const top = list.slice(0, 7); for (const [, b, vi, pr] of top) { const li = el('button', 'hit'); if (vi === 'p') { li.innerHTML = `${svg(b.icon, 18)}<b>${esc(b.phrase)}</b><small>technique</small>`; li.onclick = () => { const r = Math.round(wall.py) + mod(pr - Math.round(wall.py), G.w.rows.length); done(); glide(r, Math.round(wall.px), 700); }; } else { const r = ok(b.id); li.innerHTML = `<i style="background:${FAMILIES[b.fam].color}"></i><b>${esc(vi >= 0 ? E.foodName(b, vi) : b.name)}</b><small>${r === null ? (E.dietAllows(G.diet, b) ? 'shelf closed' : 'not in this diet') : FAMILIES[b.fam].name}</small>`; li.disabled = r === null; li.onclick = () => { done(); const c = G.w.find(r, b.id, wall.px), far = Math.abs(c - wall.px) > 14; if (far) wall.px = c - Math.sign(c - wall.px) * 12; if (vi >= 0) { const d = G.w.at(r, c), f = E.unpackForm(b, d.k, d.e); wall.override(r, c, { ...d, e: E.packForm(b, d.k, vi, f.c, f.t, f.pl) }); } glide(r, c, 900); }; } hits.append(li); } if (!top.length) hits.append(el('p', 'none', 'No food or technique by that name.')); hits.hidden = false; function done() { box.value = ''; hits.hidden = true; box.blur(); }
}
box.oninput = search; box.onkeydown = e => { if (e.key === 'Enter') { hits.querySelector('button:not(:disabled)')?.click(); e.preventDefault(); } if (e.key === 'Escape') { box.value = ''; hits.hidden = true; box.blur(); } e.stopPropagation(); };

// ---------- input ----------
gl.onpointerdown = e => { A.wake(); gl.setPointerCapture(e.pointerId); M.moved = 0; hits.hidden = true; if (G.mode === 'pick' && !M.anim?.travel) { if (M.anim) { M.anim = null; wall.fast = false; } M.drag = { x: e.clientX, y: e.clientY, t: performance.now() }; M.vx = M.vy = 0; } else if (G.mode === 'done') M.drag = { x: e.clientX, y: e.clientY, spin: 1 }; gl.classList.add('grab'); };
gl.onpointermove = e => { V.parT = calm ? [0, 0] : [(e.clientX / V.W - .5) * 2, -(e.clientY / V.H - .5) * 2]; const d = M.drag; if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; M.moved += Math.hypot(dx, dy); d.x = e.clientX; d.y = e.clientY; if (d.spin) { stage.yaw += dx * .008; stage.drag = dx * .0012; return; } const t = performance.now(), dt = Math.max(8, t - d.t) / 1000; d.t = t; const kx = dx / V.cell, ky = dy / (V.cell * CH / CW); wall.px -= kx; wall.py -= ky; M.vx = M.vx * .6 - kx / dt * .4; M.vy = M.vy * .6 - ky / dt * .4; };
gl.onpointerup = gl.onpointercancel = e => { const d = M.drag; M.drag = null; gl.classList.remove('grab'); if (!d || d.spin) return; if (performance.now() - d.t > 90) M.vx = M.vy = 0; if (M.moved < (e.pointerType === 'touch' ? 14 : 7) && G.mode === 'pick') { M.vx = M.vy = 0; let best = null, bd = 1e9; for (const q of wall.cells.values()) { const s = screen(q.r, q.c), k = Math.hypot(s.x - e.clientX, (s.y - e.clientY) * .85); if (k < bd) { bd = k; best = q; } } if (best) { if (best.r === M.focus.r && best.c === M.focus.c) commit(); else glide(best.r, best.c, 420); } } M.vx = Math.max(-26, Math.min(26, M.vx)); M.vy = Math.max(-12, Math.min(12, M.vy)); };
gl.addEventListener('wheel', e => { e.preventDefault(); if (G.mode !== 'pick' || M.anim?.travel || M.anim?.spin) return; M.anim = null; let dx = e.deltaX, dy = e.deltaY; if (e.shiftKey && !dx) { dx = dy; dy = 0; } const m = e.deltaMode ? 30 : 1; wall.px += Math.max(-1.2, Math.min(1.2, dx * m / V.cell)); wall.py += Math.max(-.6, Math.min(.6, dy * m / (V.cell * 1.5))); M.wheel = .13; M.vx = M.vy = 0; }, { passive: false });
addEventListener('keydown', e => { if ($('#dlg').open || $('#peek').open || e.metaKey || e.ctrlKey || e.altKey || /SELECT|INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return; const btn = document.activeElement?.tagName === 'BUTTON'; if (G.mode === 'pick') { const mv = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key]; if (mv) { e.preventDefault(); if (M.anim?.travel || M.anim?.spin) return; const a = M.anim, r = Math.round(a ? a.r1 : wall.py) + mv[0], c = Math.round(a ? a.c1 : wall.px) + mv[1]; glide(r, c, 260); } else if (e.key === 'Enter' && !btn) { e.preventDefault(); commit(); } else if (e.key === ' ' && !btn) { e.preventDefault(); spin(); } else if (e.key === 'Backspace') { e.preventDefault(); goBack(); } else if (e.key === '/') { e.preventDefault(); box.focus(); } else if (e.key === 'p' || e.key === 'P') { e.preventDefault(); openPeek(); } else if (/^[1-4]$/.test(e.key)) { e.preventDefault(); $$('#dials .val')[e.key - 1].focus(); } } else if (G.mode === 'title' && e.key === 'Enter' && !btn) begin(); });
$('#use').onclick = commit; $('#spin').onclick = spin; $('#back').onclick = () => goBack(); $('#auto').onclick = finishForMe;
$('#menu').onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a) menuAct(a); };
$('#bBook').onclick = openBook; $('#bHelp').onclick = openHelp; $('#tHelp').onclick = openHelp; $('#bRoom').onclick = openVisit; $('#tRoom').onclick = openVisit; $('#enter').onclick = begin; $('#carry').onclick = carry; const home = () => { if (G.mode === 'title') return; clearTimeout(serve.t); clearTimeout(serve.u); $('#menu').classList.remove('in'); G.diet = save.diet; G.mode = 'title'; V.stageT = 0; V.revealT = 0; hideLeads(); M.anim = null; wall.fast = false; wall.setWing(E.pantryWall(G.diet, 7), glazeAt(0)); tint(glazeAt(0)); M.focus = { r: 1e6, c: 1e6 }; G.picks = save.picks; show('title'); titleText(); A.music(false); }; $('#brand').onclick = () => { home(); Dv.left(); }; Dv.backButton(home, () => G.mode === 'title');
$('#dlg').onclick = e => { if (e.target === $('#dlg')) $('#dlg').close(); };
const sound = () => { $('#bSound').innerHTML = svg(save.sound ? 'sound' : 'mute', 20) + `<span>${save.sound ? 'Sound on' : 'Sound off'}</span>`; A.setSound(save.sound); A.music(save.sound && G.mode !== 'title'); }; $('#bSound').onclick = () => { save.sound = !save.sound; A.wake(); keep(); sound(); };
function titleText() { const c = $('#carry'), now = save.now; c.hidden = !now; if (now) c.textContent = `Carry on, pick ${now.path.steps.length + 2} of ${now.picks}`; $('#enter').textContent = now ? 'Start a new plate' : 'Enter the kitchen'; $('#enter').classList.toggle('go', !now); const n = E.totalDishes(G.diet, G.picks - 1); $('#tcount').textContent = commas(n); $('#tcount').style.setProperty('--fs', fit(commas(n).length, V.side ? 20 : V.narrow ? 23 : 39, V.side ? ($('.front').clientWidth - 30) / 2 : Math.min(608, V.W - 52))); $('#tcmp').innerHTML = `different dishes, ${E.comparison(n)}.<span class="more"> Not one of them is stored. Each is worked out when you ask for it.</span>`; document.querySelectorAll('[data-len]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.len === G.picks)); document.querySelectorAll('[data-diet]').forEach(b => b.setAttribute('aria-pressed', b.dataset.diet === G.diet)); }
document.querySelectorAll('[data-len]').forEach(b => b.onclick = () => { G.picks = save.picks = +b.dataset.len; keep(); titleText(); }); document.querySelectorAll('[data-diet]').forEach(b => b.onclick = () => { G.diet = save.diet = b.dataset.diet; keep(); wall.setWing(E.pantryWall(G.diet, 7), glazeAt(0)); titleText(); });

// ---------- frame ----------
let slowN = 0, frames = 0;
function step(dt) {
  clock += dt; move(dt); camera(dt); V.reveal += Math.sign(V.revealT - V.reveal) * Math.min(Math.abs(V.revealT - V.reveal), dt * .85); wall.dim += ((G.mode === 'title' ? .25 : V.stageT * .3) - wall.dim) * Math.min(1, dt * 3);
  const foc = G.mode === 'pick' && !M.anim?.travel && !M.anim?.spin ? M.focus : null; wall.update(dt, cam, V.vx, V.vy, foc); stage.g.visible = V.stage > .02; if (stage.g.visible) { stage.g.position.y = -2.35 - (1 - V.stage) * 4; stage.update(dt, V.reveal); }
  const a = screen(wall.py, wall.px), b = screen(wall.py, wall.px + 1); V.cell = Math.max(40, b.x - a.x); if (!V.top0 || dirty) { V.top0 = V.room ? V.band[0] + 12 : 176; V.bot0 = V.room ? V.H - V.band[1] + 8 : 128; }
  if (G.mode === 'pick' && !M.anim?.travel && !M.anim?.spin) { if (tTicket > 0 && (tTicket -= dt) <= 0) ticket(); if (tLead > 0 && !M.drag && (tLead -= dt) <= 0 && !wall.pending) makeLeads(); else if (tLead <= 0 && tLead > -9 && !leads.length && wall.pending) tLead = .1; }
  const t0 = performance.now(), worked = leadJob.length + thumbJobs.length; if (leadJob.length) { leadJob.shift()(); dirty = true; } else if (thumbJobs.length) { do thumbJobs.shift()(); while (thumbJobs.length && (still || performance.now() - t0 < 8)); }
  if (leads.length) leadGrow = Math.min(1, leadGrow + dt * 2.2); const fanCv = $('#fan'); if (leads.length || fanCv.dataset.on) { const f = screen(M.focus.r, M.focus.c, 1.4), tos = [...document.querySelectorAll('.lead canvas')].map(c => { const q = c.getBoundingClientRect(); return { x: q.left + 4, y: q.top + q.height / 2 }; }); fan(fanCv, leads.length ? f : null, tos, V.W, V.H, calm ? 0 : clock, 1 - Math.pow(1 - leadGrow, 2)); fanCv.dataset.on = leads.length ? 1 : ''; }
  rowSigns(); countTick(dt); if (V.rail && stops.length && G.mode !== 'title') { const L = [...G.left.slice(1)]; const S = stops.length; const live = []; for (let i = 0; i < S - 1; i++) live.push(i < picked() ? L[i] : Math.max(.02, (L.length ? L[L.length - 1] : 1) * (1 - (i - picked() + (picked() ? 1 : .35)) / (S - picked()) * .92))); river.draw(dt, stops, live, picked(), 64, V.rail.width, calm); }
  if ($('#peek').open) peekFrame(dt); if (!$('#peek').open || worked || peek.first-- > 0) renderer.render(scene, cam); dirty = false; frames++;
}
resize(); addEventListener('resize', () => { resize(); measure(); Object.values(D).forEach(q => q.V && Dv.fitWord(q.V.children[1], V.shape !== 'wide')); if (peek.i >= 0 && $('#peek').open) drawSet(); if (G.mode === 'title') titleText(); else if (G.mode === 'pick') { cT = .98; buildRail(); } }); show('title'); wall.setWing(E.pantryWall(G.diet, 7), glazeAt(0)); tint(glazeAt(0)); M.focus = { r: 1e6, c: 1e6 }; badge(); sound(); titleText();
const link = location.hash.match(/room[-=](\d{1,300})$/); const follow = l => { try { const p = E.pathOf(BigInt(l[1])); if (p) { G.hist = []; openDish(p); } } catch { /* not a room */ } }, back = Dv.resuming(); if (link) { Dv.address(); follow(link); } else if (back && save.now) carry(); document.body.classList.remove('loading');
addEventListener('hashchange', () => { const l = location.hash.match(/room[-=](\d{1,300})$/); if (l && !(G.mode === 'done' && String(G.room) === l[1])) follow(l); });
Dv.guard(gl, keep); document.addEventListener('visibilitychange', () => A.sleep(document.hidden)); addEventListener('orientationchange', () => setTimeout(() => dispatchEvent(new Event('resize')), 260));
let last = performance.now();
function loop(t) { const dt = Math.min(.05, (t - last) / 1000); const raw = t - last; last = t; step(dt); if (frames > 60 && document.visibilityState === 'visible') { slowN = raw > 42 ? slowN + 1 : Math.max(0, slowN - .5); if (slowN > 45) { slowN = 0; if (ratio > 1.25) ratio = 1.25; else if (ratio > 1) ratio = 1; else if (sun.shadow.mapSize.x > 1024) { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; } else if (renderer.shadowMap.enabled) { renderer.shadowMap.enabled = false; scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); } resize(); } } requestAnimationFrame(loop); }
document.fonts?.ready.then(() => { for (const q of wall.cells.values()) q.lab = null; for (const q of wall.cells.values()) if (q.food) wall.label(q); });
if (!still) requestAnimationFrame(loop);
window.HK = { step, G, V, M, E, wall, stage, thumbs, begin, commit, spin, goBack, finishForMe, openDish, openBook, openHelp, openVisit, openPeek, peek, walk, nudge, glide, dial, menuAct, settle, renderer, save, leads: () => leads, ready: true };
