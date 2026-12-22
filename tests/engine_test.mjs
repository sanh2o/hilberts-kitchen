// Checks the maths. Run: node tests/engine_test.mjs
import * as E from '../source/engine.js';
import assert from 'node:assert';
const t0 = Date.now();
const log = (...a) => console.log(...a);

log('foods', E.FOODS.length, '| varieties', E.FOODS.reduce((s, b) => s + b.varieties.length, 0), '| techniques', E.PROCESSES.length, '| forms', E.FORMS.length);
for (const d of Object.keys(E.DIETS)) log(d.padEnd(6), 'pantry', E.commas(BigInt(E.pantrySize(d))), '| dishes by length', [1, 2, 3, 4, 5, 6, 8].map(s => s + ':' + E.words(E.totalDishes(d, s))).join('  '));

// 1. never zero: every reachable state always has a way on
const seen = new Set(), todo = [];
for (const d of ['vegan', 'veg', 'all']) {
  seen.clear();
  for (const b of E.FOODS) if (E.canStart(b)) todo.push([E.startForm(b), E.COMPAT[b.fam]]);
  while (todo.length) {
    const [f, m] = todo.pop(), k = f * 4096 + m; if (seen.has(k)) continue; seen.add(k);
    for (const r of [1, 2, 3]) assert(E.ways(d, 6, f, m, r) > 0n, `dead end in ${E.FORMS[f].id} mask ${m} diet ${d}`);
    for (const p of E.PROCESSES) if (p.to[f] >= 0) E.FAMILIES.forEach((_, fi) => { if ((m >> fi) & 1) todo.push([p.to[f], m & E.COMPAT[fi]]); });
  }
  log('never zero:', d, seen.size, 'kitchen states, all have a way on');
}

// 2. room -> dish -> room, including enormous rooms
const R = E.rng(42); let n = 0;
const rnd = lim => { let x = 0n; for (let i = 0; i < lim.toString(2).length / 30 + 1; i++) x = x * 1073741824n + BigInt(Math.floor(R() * 1073741824)); return x % lim + 1n; };
for (let i = 1n; i <= 300n; i++) { assert.equal(E.roomOf(E.pathOf(i)), i); n++; }
for (const e of [6, 9, 12, 20, 30, 40, 60, 90, 180, 300]) for (let i = 0; i < 60; i++) { const x = rnd(10n ** BigInt(e)); assert.equal(E.roomOf(E.pathOf(x)), x); n++; }
// boundaries between lengths
let edge = 0n; for (let s = 1; s <= 7; s++) { edge += E.totalDishes('all', s); for (const x of [edge - 1n, edge, edge + 1n]) { assert.equal(E.roomOf(E.pathOf(x)), x); n++; } assert.equal(E.pathOf(edge).steps.length, s); assert.equal(E.pathOf(edge + 1n).steps.length, s + 1); }
log('room -> dish -> room:', n, 'rooms, all match');

// 3. dish -> room -> dish
for (let i = 0; i < 400; i++) { const p = E.randomPath(['veg', 'vegan', 'all'][i % 3], 1 + i % 8, R); assert.deepEqual(E.pathOf(E.roomOf(p)), p); }
log('dish -> room -> dish: 400 random dishes, all match');

// 4. the count is exact: brute force over (technique, food) for 2-step tails
for (let i = 0; i < 6; i++) {
  const p = E.randomPath('veg', 1, R), st = E.stateOf(p); let brute = 0n;
  const okd = E.DIETS.veg.ok;
  for (const a of E.PROCESSES) { const t = a.to[st.form]; if (t < 0) continue;
    for (const x of E.FOODS) { if (!okd.includes(x.diet) || !((st.mask >> x.fam) & 1) || ![...x.kinds].some(k => a.kinds.includes(k))) continue; const m2 = st.mask & E.COMPAT[x.fam];
      for (const c of E.PROCESSES) { const u = c.to[t]; if (u < 0 || !E.FORMS[u].serve) continue;
        for (const y of E.FOODS) { if (!okd.includes(y.diet) || !((m2 >> y.fam) & 1) || ![...y.kinds].some(k => c.kinds.includes(k))) continue;
          brute += BigInt(E.formsAt(x, st.k)) * BigInt(E.formsAt(y, st.k + 1)); } } } }
  assert.equal(E.optionsAt('veg', p, 2).ahead, brute); assert.equal(E.ways('veg', st.k, st.form, st.mask, 2), brute);
}
log('exact count: 6 brute-force checks match');

// 5. dishes left always shrink; choices per step
const worst = []; let games = 0, mono = 0, steps = 0; const avg = {};
for (let g = 0; g < 1500; g++) {
  const S = 5; let p = { hero: E.randomPath('veg', 1, R).hero, steps: [] }, last = E.totalDishes('veg', S), lastC = E.pantrySize('veg');
  let ok = true;
  for (let i = 0; i < S; i++) {
    const o = E.optionsAt('veg', p, S - i); assert(o.ahead > 0n && o.choices > 0); assert(o.ahead < last, 'dishes left did not shrink'); last = o.ahead;
    if (i > 0) { steps++; if (o.choices <= lastC) mono++; else ok = false; } if (i > 0 && o.choices > lastC) worst.push(i + 1); (avg[i + 1] ||= []).push(o.choices); lastC = o.choices;
    const q = E.finishRandomly('veg', p, i + 1 < S ? p.steps.length + 1 : S, R);
    // keep only next steps that can still finish
    let nx = q.steps[i]; const row = o.rows[Math.floor(R() * o.rows.length)]; const b = row.foods[Math.floor(R() * row.foods.length)];
    nx = { p: row.p, b, e: Math.floor(R() * E.formsAt(E.FOODS[b], o.k)) }; p = { hero: p.hero, steps: [...p.steps, nx] };
  }
  assert(E.FORMS[E.stateOf(p).form].serve); if (ok) games++;
}
log('1500 games: dishes left shrank at every step.', `Choices per step also shrank in ${(100 * mono / steps).toFixed(1)}% of steps`);
log('steps where choices rose:', worst.reduce((a, x) => (a[x] = (a[x] || 0) + 1, a), {}));
log('median choices per step:', Object.entries(avg).map(([k, v]) => k + ':' + E.commas(BigInt(v.sort((a, b) => a - b)[v.length >> 1]))).join('  '));

// 6. a shelf visits every form exactly once
for (const m of [2, 7, 96, 1000, 13824]) { const f = E.scramble(m, 5), s = new Set(); for (let i = 0; i < m; i++) s.add(f(i)); assert.equal(s.size, m); }
log('shelves: every form appears exactly once per pass');

for (let i = 0; i < 14; i++) { const p = E.randomPath('veg', 4, R), d = E.dishName(p); log('·', d.full, '|', E.tastingNote(p).line); }
log('done in', Date.now() - t0, 'ms');
