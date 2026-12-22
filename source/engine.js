// The counting engine. Nothing here stores a dish. A dish is a path, a path is
// a whole number (its room), and either one can be rebuilt from the other.

import { FOODS, FAMILIES, CLASHES, GROUPS, PLACES, PLACES_OPEN, TASTES } from './data_pantry.js';
import { FORMS, PROCESSES, FORM_ID, PROC, ELEMENTS, KINDS } from './data_processes.js';

export { FOODS, FAMILIES, GROUPS, PLACES, TASTES, FORMS, PROCESSES, FORM_ID, PROC, ELEMENTS, KINDS };

const NF = FAMILIES.length;
const ALL_MASK = (1 << NF) - 1;
const famIx = Object.fromEntries(FAMILIES.map((f, i) => [f.id, i]));
export const COMPAT = FAMILIES.map(() => ALL_MASK);
for (const [a, b] of CLASHES) {
  COMPAT[famIx[a]] &= ~(1 << famIx[b]);
  COMPAT[famIx[b]] &= ~(1 << famIx[a]);
}

export const DIETS = {
  veg: { name: 'Vegetarian with eggs', ok: 'vme' },
  vegan: { name: 'Vegan', ok: 'v' },
  all: { name: 'Everything', ok: 'vmefa' },
};
const dietOK = (diet, b) => DIETS[diet].ok.includes(b.diet);

export const placesAt = k => PLACES_OPEN[Math.min(k, PLACES_OPEN.length - 1)];
const kCap = k => Math.min(k, PLACES_OPEN.length - 1);

// Which form a first ingredient starts in.
export function startForm(food) {
  if (food.group === 'Q') return FORM_ID.drink;
  if (food.shape.kind === 'bowl') return FORM_ID.puree;
  if (food.shape.kind === 'nest') return FORM_ID.noodles;
  if (food.shape.kind === 'disc') return FORM_ID.flat;
  if (food.group === 'P') return FORM_ID.crumb;
  return FORM_ID.raw;
}
export const dietAllows = dietOK;
export const canStart = food => food.group !== 'K' && !(food.kinds === 'C');

const fits = PROCESSES.map(p => FOODS.map(b => [...b.kinds].some(k => p.kinds.includes(k))));

// ---------- counting ----------
const aggCache = {};
function agg(diet) {
  if (!aggCache[diet]) {
    aggCache[diet] = PROCESSES.map((p, pi) => {
      const a = new Array(NF).fill(0);
      FOODS.forEach((b, bi) => { if (fits[pi][bi] && dietOK(diet, b)) a[b.fam] += b.forms; });
      return a;
    });
  }
  return aggCache[diet];
}

const memo = { veg: new Map(), vegan: new Map(), all: new Map() };
// How many ways to finish with r more steps, being at step k in this form with these shelves open.
export function ways(diet, k, form, mask, r) {
  if (r === 0) return FORMS[form].serve ? 1n : 0n;
  k = kCap(k);
  const key = (((r * 8 + k) * 32 + form) * 4096) + mask;
  const m = memo[diet];
  const hit = m.get(key);
  if (hit !== undefined) return hit;
  const A = agg(diet), pl = placesAt(k);
  // group by (next form, family) so that long dishes stay quick
  const acc = new Map();
  for (const p of PROCESSES) {
    const t = p.to[form];
    if (t < 0) continue;
    const a = A[p.id];
    for (let f = 0; f < NF; f++) if ((mask >> f) & 1 && a[f]) {
      const kk = t * 16 + f;
      acc.set(kk, (acc.get(kk) || 0) + a[f]);
    }
  }
  let sum = 0n;
  for (const [kk, n] of acc) {
    const t = kk >> 4, f = kk & 15;
    sum += BigInt(n) * BigInt(pl) * ways(diet, k + 1, t, mask & COMPAT[f], r - 1);
  }
  m.set(key, sum);
  return sum;
}

export function pantrySize(diet) {
  let n = 0;
  for (const b of FOODS) if (canStart(b) && dietOK(diet, b)) n += b.forms * placesAt(0);
  return n;
}
const totMemo = {};
export function totalDishes(diet, s) {
  const key = diet + s;
  if (totMemo[key] === undefined) {
    let n = 0n;
    for (const b of FOODS) if (canStart(b) && dietOK(diet, b)) n += BigInt(b.forms * placesAt(0)) * ways(diet, 1, startForm(b), COMPAT[b.fam], s);
    totMemo[key] = n;
  }
  return totMemo[key];
}

// ---------- ingredient forms: variety, condition, cut, place ----------
export function packForm(b, k, v, c, t, pl) {
  const g = GROUPS[b.group];
  return ((v * g.cond.length + c) * g.cut.length + t) * placesAt(k) + pl;
}
export function unpackForm(b, k, e) {
  const g = GROUPS[b.group], P = placesAt(k);
  const pl = e % P; e = Math.floor(e / P);
  const t = e % g.cut.length; e = Math.floor(e / g.cut.length);
  const c = e % g.cond.length; const v = Math.floor(e / g.cond.length);
  return { v, c, t, pl };
}
export const formsAt = (b, k) => b.forms * placesAt(k);

// A pick is { b: food index, e: form index }. A path is { hero, steps: [{ p, b, e }] }.
export function stateOf(path) {
  const h = FOODS[path.hero.b];
  let form = startForm(h), mask = COMPAT[h.fam], k = 1;
  for (const s of path.steps) {
    form = PROCESSES[s.p].to[form];
    mask &= COMPAT[FOODS[s.b].fam];
    k++;
  }
  return { form, mask, k };
}

// Which foods fit a technique, sorted by shelf, for each diet.
const shelfCache = {};
function shelves(diet) {
  return shelfCache[diet] ||= PROCESSES.map(p => {
    const by = FAMILIES.map(() => []);
    FOODS.forEach((b, bi) => { if (fits[p.id][bi] && dietOK(diet, b)) by[b.fam].push(bi); });
    return by;
  });
}
// The options at a step: every technique that fits, with its partner foods.
export function optionsAt(diet, path, r) {
  const { form, mask, k } = stateOf(path), S = shelves(diet), A = agg(diet), pl = placesAt(k);
  const rows = []; let choices = 0, ahead = 0n;
  for (const p of PROCESSES) {
    const t = p.to[form];
    if (t < 0) continue;
    let foods = [], n = 0;
    for (let f = 0; f < NF; f++) {
      if (!((mask >> f) & 1) || !S[p.id][f].length) continue;
      const w = ways(diet, k + 1, t, mask & COMPAT[f], r - 1);
      if (w === 0n) continue;
      const c = A[p.id][f] * pl;
      foods = foods.concat(S[p.id][f]); n += c; ahead += BigInt(c) * w;
    }
    if (foods.length) { rows.push({ p: p.id, foods, n }); choices += n; }
  }
  return { rows, choices, ahead, k, form, mask };
}

// ---------- room number <-> path (always over the full pantry) ----------
const D = 'all';
export function roomOf(path) {
  const s = path.steps.length;
  let off = 0n;
  for (let i = 1; i < s; i++) off += totalDishes(D, i);
  let idx = 0n;
  for (let bi = 0; bi < path.hero.b; bi++) {
    const b = FOODS[bi];
    if (canStart(b)) idx += BigInt(formsAt(b, 0)) * ways(D, 1, startForm(b), COMPAT[b.fam], s);
  }
  const h = FOODS[path.hero.b];
  let form = startForm(h), mask = COMPAT[h.fam], k = 1, r = s;
  idx += BigInt(path.hero.e) * ways(D, 1, form, mask, s);
  const A = agg(D);
  for (const st of path.steps) {
    for (const p of PROCESSES) {
      const t = p.to[form];
      if (t < 0) continue;
      if (p.id < st.p) {
        for (let f = 0; f < NF; f++) if ((mask >> f) & 1 && A[p.id][f])
          idx += BigInt(A[p.id][f] * placesAt(k)) * ways(D, k + 1, t, mask & COMPAT[f], r - 1);
      } else if (p.id === st.p) {
        for (let bi = 0; bi < st.b; bi++) {
          const b = FOODS[bi];
          if (fits[p.id][bi] && (mask >> b.fam) & 1) idx += BigInt(formsAt(b, k)) * ways(D, k + 1, t, mask & COMPAT[b.fam], r - 1);
        }
        idx += BigInt(st.e) * ways(D, k + 1, t, mask & COMPAT[FOODS[st.b].fam], r - 1);
      }
    }
    form = PROCESSES[st.p].to[form]; mask &= COMPAT[FOODS[st.b].fam]; k++; r--;
  }
  return off + idx + 1n;
}

export const MAX_STEPS = 60;
export function pathOf(room) {
  let n = BigInt(room) - 1n;
  if (n < 0n) return null;
  let s = 1;
  while (true) {
    const t = totalDishes(D, s);
    if (n < t) break;
    n -= t; s++;
    if (s > MAX_STEPS) return null;
  }
  const path = { hero: null, steps: [] };
  let form, mask;
  for (let bi = 0; bi < FOODS.length; bi++) {
    const b = FOODS[bi];
    if (!canStart(b)) continue;
    const w = ways(D, 1, startForm(b), COMPAT[b.fam], s), block = BigInt(formsAt(b, 0)) * w;
    if (n < block) { path.hero = { b: bi, e: Number(n / w) }; n %= w; form = startForm(b); mask = COMPAT[b.fam]; break; }
    n -= block;
  }
  const A = agg(D);
  for (let k = 1, r = s; r > 0; k++, r--) {
    let done = false;
    for (const p of PROCESSES) {
      const t = p.to[form];
      if (t < 0) continue;
      let block = 0n;
      for (let f = 0; f < NF; f++) if ((mask >> f) & 1 && A[p.id][f])
        block += BigInt(A[p.id][f] * placesAt(k)) * ways(D, k + 1, t, mask & COMPAT[f], r - 1);
      if (n >= block) { n -= block; continue; }
      for (let bi = 0; bi < FOODS.length; bi++) {
        const b = FOODS[bi];
        if (!fits[p.id][bi] || !((mask >> b.fam) & 1)) continue;
        const w = ways(D, k + 1, t, mask & COMPAT[b.fam], r - 1), bl = BigInt(formsAt(b, k)) * w;
        if (n < bl) {
          path.steps.push({ p: p.id, b: bi, e: Number(n / w) }); n %= w;
          form = t; mask &= COMPAT[b.fam]; done = true; break;
        }
        n -= bl;
      }
      break;
    }
    if (!done) throw new Error('Room lookup failed');
  }
  return path;
}

// ---------- small tools ----------
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hash(...xs) {
  let h = 2166136261;
  for (const x of xs) { h ^= (x | 0) + 0x9e3779b9; h = Math.imul(h, 16777619); h ^= h >>> 13; }
  return h >>> 0;
}
export const hashPath = p => p.steps.reduce((h, s) => hash(h, s.p, s.b, s.e), hash(p.hero.b, p.hero.e));

const gcd = (a, b) => b ? gcd(b, a % b) : a;
// Walks a shelf of n forms in a scrambled order that visits every one exactly once.
export function scramble(n, seed) {
  if (n <= 2) return i => ((i % n) + n) % n;
  let a = (hash(seed, 1) % (n - 1)) + 1; while (gcd(a, n) !== 1) a = (a % (n - 1)) + 1;
  const c = hash(seed, 2) % n;
  return i => { i = ((i % n) + n) % n; return Number((BigInt(a) * BigInt(i) + BigInt(c)) % BigInt(n)); };
}
export function shuffled(list, seed) {
  const a = [...list], R = rng(seed);
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// ---------- the wall: rows x columns -> an option ----------
export function pantryWall(diet, seed) {
  const rows = [];
  FAMILIES.forEach((f, fi) => {
    const foods = shuffled(FOODS.filter(b => b.fam === fi && canStart(b) && dietOK(diet, b)).map(b => b.id), hash(seed, fi));
    if (foods.length) rows.push({ fam: fi, foods, n: foods.reduce((s, b) => s + formsAt(FOODS[b], 0), 0) });
  });
  return makeWall(shuffled(rows, seed ^ 77), 0, seed);
}
export function stepWall(diet, path, r, seed) {
  const o = optionsAt(diet, path, r);
  const rows = o.rows.map(x => ({ p: x.p, n: x.n, foods: shuffled(x.foods, hash(seed, x.p)) }));
  const w = makeWall(interleave(rows, seed), o.k, seed);
  return Object.assign(w, o, { rows: w.rows });
}
function interleave(rows, seed) {
  // spread the elements out so neighbouring rows glow in different colours
  const groups = {};
  for (const r of shuffled(rows, seed)) (groups[PROCESSES[r.p].el] ||= []).push(r);
  const out = []; const G = Object.values(groups);
  while (out.length < rows.length) {
    G.sort((a, b) => b.length - a.length);
    let g = G.find(q => q.length && (!out.length || PROCESSES[q[0].p].el !== PROCESSES[out[out.length - 1].p].el)) || G.find(q => q.length);
    out.push(g.shift());
  }
  return out;
}
function makeWall(rows, k, seed) {
  const M = (a, n) => ((a % n) + n) % n;
  const scr = new Map();
  return {
    rows, k, seed,
    row: r => rows[M(r, rows.length)],
    rowIx: r => M(r, rows.length),
    at(r, c) {
      const ri = M(r, rows.length), row = rows[ri], L = row.foods.length;
      const b = row.foods[M(c + ri * 3, L)], turn = Math.floor((c + ri * 3) / L);
      const key = b * 256 + ri;
      if (!scr.has(key)) scr.set(key, scramble(formsAt(FOODS[b], k), hash(seed, b, ri)));
      const e = scr.get(key)(turn);
      return row.p === undefined ? { b, e, k, fam: row.fam } : { p: row.p, b, e, k };
    },
    // the nearest column in row r that shows food b
    find(r, b, near = 0) {
      const ri = M(r, rows.length), row = rows[ri], i = row.foods.indexOf(b);
      if (i < 0) return null;
      const L = row.foods.length, base = i - ri * 3;
      return base + Math.round((near - base) / L) * L;
    },
  };
}

// A wall that only shows the foods in one finished path.
export function pathWall(path) {
  const L = [{ ...path.hero, k: 0 }, ...path.steps.map((s, i) => ({ ...s, k: i + 1 }))];
  return { rows: [], k: 0, at: (r, c) => L[(((c + r * 2) % L.length) + L.length) % L.length] };
}
export function randomPick(wall, R = Math.random) {
  const r = Math.floor(R() * wall.rows.length);
  return { r, c: Math.floor(R() * wall.rows[r].foods.length * 97) };
}
export function finishRandomly(diet, path, total, R = Math.random) {
  const p = { hero: path.hero, steps: [...path.steps] };
  while (p.steps.length < total) {
    const o = optionsAt(diet, p, total - p.steps.length);
    const row = o.rows[Math.floor(R() * o.rows.length)];
    const b = row.foods[Math.floor(R() * row.foods.length)];
    p.steps.push({ p: row.p, b, e: Math.floor(R() * formsAt(FOODS[b], o.k)) });
  }
  return p;
}
export function randomPath(diet, total, R = Math.random) {
  // mostly begin with something you could hold: people picture a dish that way
  const all = FOODS.filter(b => canStart(b) && dietOK(diet, b)), main = all.filter(b => ['V', 'L', 'M', 'D', 'G'].includes(b.group)), starts = R() < .85 ? main : all;
  const b = starts[Math.floor(R() * starts.length)];
  return finishRandomly(diet, { hero: { b: b.id, e: Math.floor(R() * formsAt(b, 0)) }, steps: [] }, total, R);
}

// ---------- words ----------
const lower = s => s.replace(/^(MD-2)?(.)/, (m, a, b) => a ? m : b.toLowerCase());
export function foodName(b, v) {
  const q = b.varieties[v];
  return q.solo ? q.name : q.name + ' ' + lower(b.name);
}
export function describe(pick, k) {
  const b = FOODS[pick.b], f = unpackForm(b, k, pick.e), g = GROUPS[b.group];
  const v = b.varieties[f.v];
  return { food: b, ...f, variety: v, name: foodName(b, f.v), cond: g.cond[f.c], cut: g.cut[f.t], place: PLACES[f.pl],
    detail: `${g.cond[f.c]}, ${g.cut[f.t]}, from ${PLACES[f.pl]}` };
}
const quietCond = new Set(['fresh', 'raw', 'plain', 'dry']);
export function shortName(pick, k) {
  const d = describe(pick, k);
  return (quietCond.has(d.cond) ? '' : d.cond + ' ') + d.name;
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
export { cap };

export function tasteOf(path) {
  const t = [0, 0, 0, 0, 0, 0, 0];
  const add = (b, w) => FOODS[b].taste.forEach((x, i) => t[i] += x * w);
  const condFx = { smoked: [3, .6], candied: [0, 1.6], pickled: [1, 1.6], fermented: [1, .9], 'salt-cured': [2, 1.6], salted: [2, 1.4], brined: [2, 1.2], charred: [3, 1], 'honey-soaked': [0, 1.4], sweetened: [0, 1.4], spiced: [6, .7], 'spice-rubbed': [6, .7], buttered: [5, 1], 'sun-dried': [4, .5], aged: [4, .5], 'dry-aged': [4, .7], 'slow-aged': [4, .5] };
  const pick = (x, k, w) => {
    add(x.b, w); const fx = condFx[describe(x, k).cond]; if (fx) t[fx[0]] += fx[1] * w;
  };
  pick(path.hero, 0, 1);
  const procFx = { caramelise: [[0, 1], [3, .5]], torch: [[3, .6]], toffee: [[0, 1.6]], candyin: [[0, 1.6]], ferment: [[1, 1], [4, .7]], pickle: [[1, 1.4]], cure: [[2, 1]], deepfry: [[5, 1.3]], roast: [[4, .6]], grill: [[3, .5], [4, .5]], smoke: [[3, .7]], reduce: [[4, .4], [2, .3]], braise: [[4, .6]], confit: [[5, 1]], sear: [[4, .5]], dry: [[4, .4]] };
  path.steps.forEach((s, i) => {
    pick(s, i + 1, .62);
    for (const [ix, a] of procFx[PROCESSES[s.p].key] || []) t[ix] += a * .7;
  });
  const m = 1 + path.steps.length * .22;
  return t.map(x => Math.min(5, x / m));
}
export const isSweet = t => t[0] > 1.35 && t[0] > (t[2] + t[4] + t[6]) * .85 + t[3] * .15;

const dull = new Set(['tossed', 'crowned', 'dusted', 'drizzled', 'blended', 'blitzed', 'kneaded', 'layered', 'wrapped', 'folded', 'set', 'skewered', 'hand-cut', 'shaped', 'piled', 'griddled', 'steeped', 'curdled', 'boiled down', 'ground', 'simmered', 'pot-cooked', 'proved', 'whipped', 'emulsified', 'frozen', 'churned', 'cooked', 'chilled', 'reduced', 'dipped', 'crusted', 'stuffed', 'preserved', 'shaved', 'deglazed', 'baked', 'marinated', 'cured', 'dried']);
export function dishName(path) {
  const { form } = stateOf(path), F = FORMS[form], h = hashPath(path), t = tasteOf(path), sweet = isSweet(t);
  const nouns = sweet ? F.swt : F.sav;
  const [noun, variant] = nouns[h % nouns.length];
  const hero = FOODS[path.hero.b];
  let adj = '';
  for (const s of path.steps) {
    const p = PROCESSES[s.p];
    if (p.key === 'smoke' || p.key === 'coldsmoke' || p.key === 'grill') adj = `${lower(FOODS[s.b].name)} ${p.key === 'grill' ? 'grilled' : 'smoked'}`.replace(/ (\w+)$/, '-$1');
    else if (!dull.has(p.past)) { if (!adj) adj = p.past; }
  }
  const hv = describe(path.hero, 0);
  const seen = new Set([hero.id]); const withs = [];
  for (let i = path.steps.length - 1; i >= 0; i--) {
    const b = FOODS[path.steps[i].b];
    if (seen.has(b.id) || b.group === 'K') continue;
    seen.add(b.id);
    if (withs.length < 3) withs.unshift(lower(b.varieties[0].solo && b.name.length > 14 ? b.name : b.name));
  }
  const list = withs.length > 1 ? withs.slice(0, -1).join(', ') + ' and ' + withs[withs.length - 1] : withs[0] || '';
  let heroWord = hv.name;
  const nw = noun.toLowerCase();
  if (nw === adj.replace(/ed$/, '')) adj = '';
  const name = cap(`${adj ? adj + ' ' : ''}${adj ? heroWord : heroWord} ${noun}`.replace(/\s+/g, ' '));
  return { title: name, withs: list ? 'with ' + list : '', full: name + (list ? ' with ' + list : ''), noun, variant, sweet, form, taste: t };
}

export function tastingNote(path) {
  const n = dishName(path), t = n.taste, names = ['sweet', 'sour', 'salty', 'bitter', 'savoury', 'rich', 'hot'];
  const ord = t.map((x, i) => [x, i]).sort((a, b) => b[0] - a[0]);
  const top = ord.filter(x => x[0] > .7).slice(0, 3).map(x => names[x[1]]);
  const tex = { raw: 'crisp and fresh', cooked: 'browned outside, tender inside', soup: 'silky and spoonable', stew: 'thick and slow', puree: 'smooth', baked: 'golden crust, soft crumb', fried: 'shattering crunch', frozen: 'cold, then melting', set: 'wobbly', pickled: 'bright and crunchy', crumb: 'dry and scatterable', parcel: 'a soft bite, then the filling', candy: 'hard snap', foam: 'airy', drink: 'drinkable', layered: 'one texture after another', flat: 'chewy and blistered', skewer: 'charred at the edges', noodles: 'slippery with some bite', pilaf: 'separate, steamy grains', patty: 'crisp shell, soft centre' }[FORMS[n.form].id];
  let tip;
  if (t[5] > 1.6 && t[1] < .7) tip = 'It is rich with little acid. Something sour would lift it.';
  else if (t[0] > 1.8 && t[2] < .35) tip = 'It is quite sweet. A pinch of salt would make the sweetness clearer.';
  else if (t[3] > 1.3) tip = 'Bitterness leads. Salt or fat would round it off.';
  else if (t[6] > 1.5 && t[5] < .8) tip = 'It is hot. Fat or dairy would calm the capsaicin, and water would not.';
  else if (t[4] < .5 && t[0] < 1) tip = 'It is mild. Something savoury, like miso or browned onion, would add depth.';
  else if (t[1] > 2) tip = 'It is sharp. A little sugar would balance the acid.';
  else tip = 'It is well balanced: no single taste drowns the others.';
  return { line: `${top.length ? cap(top.join(', ').replace(/, ([^,]*)$/, ' and $1')) : 'Mild'}. ${cap(tex)}.`, tip };
}

export function recipe(path) {
  const out = [{ text: `Start with ${shortName(path.hero, 0)}`, detail: describe(path.hero, 0).detail, note: '', k: 0 }];
  path.steps.forEach((s, i) => {
    const p = PROCESSES[s.p];
    out.push({ text: `${p.phrase} ${shortName(s, i + 1)}`, detail: describe(s, i + 1).detail, note: p.note, el: p.el, icon: p.icon, k: i + 1 });
  });
  return out;
}

// ---------- big numbers in plain words ----------
const ILL = ['', 'thousand', 'million', 'billion', 'trillion', 'quadrillion', 'quintillion', 'sextillion', 'septillion', 'octillion', 'nonillion', 'decillion', 'undecillion', 'duodecillion', 'tredecillion', 'quattuordecillion', 'quindecillion', 'sexdecillion', 'septendecillion', 'octodecillion', 'novemdecillion', 'vigintillion'];
export const commas = n => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
export function words(n) {
  n = BigInt(n);
  const s = n.toString();
  if (s.length <= 6) return commas(n);
  const g = Math.floor((s.length - 1) / 3);
  if (g >= ILL.length) { const e = s.length - 1; return `${s[0]}.${s.slice(1, 3)} × 10^${e}`; }
  const lead = s.slice(0, s.length - g * 3), dec = s.slice(lead.length, lead.length + (3 - lead.length) + (lead.length === 3 ? 1 : 0));
  return `${lead}${dec ? '.' + dec : ''} ${ILL[g]}`;
}
export const log10 = n => { const s = BigInt(n).toString(); return s.length - 1 + Math.log10(parseFloat(s[0] + '.' + (s.slice(1, 16) || '0'))); };

const SCALE = [
  [0, 'one plate'], [2, 'about as many as the seats in a restaurant'], [3.3, 'more than the recipes in a thick cookbook'],
  [4.5, 'more than the dinners in a long life'], [6, 'more than the seconds in eleven days'], [7.5, 'more than the seconds in a year'],
  [9.4, 'more than the seconds in a lifetime'], [9.92, 'more than all the people alive'], [11.6, 'more than the stars in our galaxy'],
  [13.6, 'more than the cells in your body'], [17.64, 'more than the seconds since the Big Bang'], [19, 'more than the grains of sand on Earth, by common estimates'],
  [24.3, 'more than the stars in the visible universe, by most estimates'], [25, 'more than the water molecules in a glass'], [28, 'more than the atoms in your body'],
  [31, 'more than all the bacteria on Earth'], [46.7, 'more than the water molecules in the oceans'], [50.2, 'more than the atoms in the whole Earth'],
  [57.1, 'more than the atoms in the Sun'], [80, 'more than the atoms in the visible universe'], [120, 'more than the possible games of chess'],
];
export function comparison(n) {
  const l = log10(n); let out = SCALE[0][1];
  for (const [e, s] of SCALE) if (l >= e) out = s;
  return out;
}
