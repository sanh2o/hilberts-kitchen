// Models for every food in the pantry, in every condition and cut.
// buildFood() returns { solid: Mesh, glass: Mesh | null }. Units: about 1.3 wide, resting on y = 0.
import { Mesh, T, hex, mix, mul, tune, labMix, noise, fbm, mound } from './mesh_kit.js';
import { rng, hash } from './engine.js';

const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos;
const W = [1, 1, 1], WHITE = hex('#fbfaf5'), CHAR = hex('#17110e'), BROWN = hex('#5c3014'), LEAF = hex('#4a8c34'), STEM = hex('#6a5a2c'), CREAM = hex('#f4ecd2'), ICE = hex('#dfeefa');
const SALTY = [.45, .35, .3], WET = [.18, .35, .15], WAX = [.26, .28, .1], MATTE = [.85, .15, .5], SKIN = [.38, .25, .18], LEAFY = [.5, .55, .3];
const g = (x, a, w) => Math.exp(-((x - a) * (x - a)) / (w * w));
const j = (R, a) => (R() - .5) * 2 * a;

// ---------- what a slice looks like inside ----------
const SECTION = {
  Tomato: 'tomato', Orange: 'citrus', Lemon: 'citrus', Lime: 'citrus', Grapefruit: 'citrus', Yuzu: 'citrus', Pomelo: 'citrus', Mandarin: 'citrus', Kumquat: 'citrus',
  Apple: 'core', Pear: 'core', Quince: 'core', Onion: 'rings', Shallot: 'rings', Leek: 'rings', Beetroot: 'rings', Carrot: 'heart', Parsnip: 'heart', Cucumber: 'seeds', Zucchini: 'seeds',
  Aubergine: 'seeds', Guava: 'seeds', 'Bottle gourd': 'seeds', 'Ridge gourd': 'seeds', 'Bitter gourd': 'seeds', Okra: 'okra', Kiwi: 'kiwi', 'Dragon fruit': 'specks', Watermelon: 'melon', Muskmelon: 'hollow',
  Papaya: 'papaya', Pumpkin: 'hollow', Avocado: 'pit', Peach: 'pit', Plum: 'pit', Apricot: 'pit', Mango: 'pit', 'Raw mango': 'pit', Cherry: 'pit', Lychee: 'pit', Amla: 'pit', Kokum: 'pit', Chikoo: 'pit', Fig: 'fig', Pomegranate: 'arils', 'Passion fruit': 'arils',
  'Lotus root': 'lotus', Pineapple: 'fibre', Coconut: 'coco', Egg: 'egg', Banana: 'banana', Radish: 'rind', Daikon: 'rind', Turnip: 'rind', Persimmon: 'star', 'Bell pepper': 'pepper', Chilli: 'pepper', 'Dried chilli': 'pepper',
  Beef: 'marble', Pork: 'marble', Venison: 'marble', Lamb: 'marble', Goat: 'marble', Tuna: 'marble', Salmon: 'stripes', Bread: 'crumb', Cabbage: 'leaves', 'Brussels sprout': 'leaves', Lettuce: 'leaves', Seitan: 'marble', 'Custard apple': 'arilsw', Jackfruit: 'fibre',
};
// rho 0 centre .. 1 edge, a = angle
export function sectionColor(food, skin, flesh) {
  const k = SECTION[food.name] || 'plain', dark = hex('#2a1c10'), seed = hex('#e8d8a0'), pale = mix(flesh, WHITE, .5), deep = tune(flesh, -.08, 1.15);
  const N = (r, a, f = 5) => noise(cos(a) * r * f + 9, sin(a) * r * f + 4, 2.5);
  const edge = (r, c, w = .94) => r > w ? skin : c;
  switch (k) {
    case 'citrus': return (r, a) => { if (r > .93) return skin; if (r > .84) return WHITE; const q = (a / TAU * 10) % 1, m = Math.abs(q - .5); if (m > .46 - .02 / Math.max(r, .1) || r < .08) return mix(flesh, WHITE, .75); return mix(flesh, tune(flesh, -.06, 1.2), N(r, a, 14)); };
    case 'tomato': return (r, a) => { if (r > .95) return skin; if (r > .8) return flesh; const q = (a / TAU * 5) % 1, m = Math.abs(q - .5); if (m > .4 || r < .22) return mix(flesh, WHITE, .12); const s = N(r, a, 16); return s > .62 ? seed : tune(skin, -.03, 1.05); };
    case 'core': return (r, a) => { const q = (a / TAU * 5) % 1; if (r < .3 && Math.abs(q - .5) < .5 - r) return r > .08 && r < .22 && Math.abs(q - .5) < .16 ? dark : tune(flesh, -.07); return edge(r, mix(flesh, WHITE, .2 * N(r, a)), .955); };
    case 'rings': return (r, a) => { const w = .5 + .5 * sin(r * 46); return edge(r, mix(flesh, tune(food.name === 'Beetroot' ? mix(flesh, WHITE, .25) : skin, .08), w * (food.name === 'Beetroot' ? .55 : .35 + .3 * (r > .8))), .95); };
    case 'heart': return (r, a) => r < .42 ? mix(flesh, WHITE, .28 + .1 * N(r, a)) : r < .46 ? deep : edge(r, flesh, .95);
    case 'seeds': return (r, a) => { const q = (a / TAU * 18 + (r > .42 ? .5 : 0)) % 1; if (((r > .3 && r < .4) || (r > .5 && r < .6)) && Math.abs(q - .5) < .2) return mix(seed, food.name === 'Aubergine' ? hex('#a88848') : WHITE, .2); return edge(r, r < .66 ? mix(flesh, WHITE, .25 * N(r, a)) : mix(flesh, skin, .15), .93); };
    case 'okra': return (r, a) => { const q = (a / TAU * 5) % 1, m = Math.abs(q - .5); return r < .72 && m < .36 ? (r > .3 && r < .5 && m < .18 ? CREAM : tune(flesh, .12)) : edge(r, flesh, .9); };
    case 'kiwi': return (r, a) => { if (r > .95) return skin; if (r < .2) return mix(flesh, WHITE, .75); const q = (a / TAU * 24) % 1; if (r > .28 && r < .46 && Math.abs(q - .5) < .22) return dark; return mix(flesh, WHITE, .22 * (.5 + .5 * sin(a * 24)) * (1 - r)); };
    case 'specks': return (r, a) => r > .92 ? skin : noise(cos(a) * r * 17, sin(a) * r * 17, 1) > .74 ? dark : flesh;
    case 'melon': return (r, a) => { if (r > .95) return skin; if (r > .88) return hex('#dceab8'); const q = (a / TAU * 12 + (r > .55 ? .5 : 0)) % 1; if (((r > .38 && r < .47) || (r > .6 && r < .69)) && Math.abs(q - .5) < .13) return dark; return mix(flesh, WHITE, .12 * N(r, a, 12)); };
    case 'hollow': return (r, a) => r < .4 ? mix(tune(flesh, -.12), seed, N(r, a, 15) > .55 ? .7 : .1) : edge(r, flesh, .94);
    case 'papaya': return (r, a) => r < .38 ? (N(r, a, 17) > .45 ? hex('#1c2018') : tune(flesh, -.1)) : edge(r, flesh, .94);
    case 'pit': return (r, a) => r < .36 ? mix(hex('#7a4a26'), hex('#4c2a14'), N(r, a, 9)) : r < .42 ? deep : edge(r, food.name === 'Avocado' ? mix(flesh, hex('#8cb04a'), (r - .6) * 2) : flesh, .945);
    case 'fig': return (r, a) => r < .72 ? mix(flesh, seed, N(r, a, 20) > .6 ? .8 : .1) : edge(r, CREAM, .92);
    case 'arils': return (r, a) => r > .86 ? edge(r, CREAM, .94) : N(r, a, 13) > .36 ? mix(flesh, food.name === 'Passion fruit' ? dark : tune(flesh, .15), N(r, a, 22) > .6 ? .85 : 0) : mix(CREAM, flesh, .3);
    case 'arilsw': return (r, a) => N(r, a, 12) > .64 ? dark : edge(r, flesh, .92);
    case 'lotus': return (r, a) => { const q = (a / TAU * 8) % 1; const d = Math.hypot((r - .6) * 1, (q - .5) * .55); return d < .15 || r < .11 ? hex('#5a4024') : edge(r, flesh, .94); };
    case 'fibre': return (r, a) => r < .2 ? mix(flesh, WHITE, .45) : edge(r, mix(flesh, WHITE, .35 * Math.pow(.5 + .5 * sin(a * 34 + r * 3), 3)), .93);
    case 'coco': return (r) => r > .93 ? skin : r > .88 ? tune(skin, -.1) : r > .58 ? WHITE : mix(ICE, WHITE, .5);
    case 'egg': return (r) => r < .55 ? flesh : r > .97 ? skin : WHITE;
    case 'banana': return (r, a) => { const q = Math.abs((a / TAU * 3) % 1 - .5); return r < .3 && q < .14 ? dark : edge(r, mix(flesh, WHITE, .2 * N(r, a)), .9); };
    case 'rind': return (r, a) => edge(r, mix(flesh, WHITE, .3 * (.5 + .5 * sin(a * 20))), .93);
    case 'star': return (r, a) => { const q = Math.abs((a / TAU * 8) % 1 - .5); return r < .5 && q < .22 * (1 - r) ? tune(flesh, -.12) : edge(r, flesh, .95); };
    case 'pepper': return (r, a) => r > .93 ? skin : r > .76 ? flesh : r > .7 ? mix(flesh, WHITE, .4) : N(r, a, 12) > .55 ? CREAM : mix(flesh, WHITE, .55);
    case 'marble': return (r, a) => { const v = Math.abs(fbm(cos(a) * r * 3.4 + 3, sin(a) * r * 3.4, 1.7) - .5); return r > .92 ? mix(flesh, CREAM, .7) : v < .035 ? mix(flesh, CREAM, .75) : mix(flesh, tune(flesh, -.08), N(r, a, 7)); };
    case 'stripes': return (r, a) => mix(flesh, WHITE, .55 * Math.pow(Math.abs(sin(r * 15 + cos(a) * 2)), 10));
    case 'crumb': return (r, a) => r > .9 ? skin : N(r, a, 16) > .66 ? tune(flesh, -.12) : flesh;
    case 'leaves': return (r, a) => { const w = fbm(cos(a) * r * 3, sin(a) * r * 3, 5); return mix(WHITE, skin, Math.pow(.5 + .5 * sin(r * 26 + w * 11), 2) * (.25 + .6 * r)); };
    default: return (r, a) => edge(r, mix(flesh, tune(flesh, .06), N(r, a)), .94);
  }
}

// ---------- silhouettes for round and long things ----------
// profile(v) -> [radius, height], v from top to bottom
function profileOf(s) {
  if (s.kind === 'pear') {
    const long = s.long || 1, r = .4;
    return v => { const f = v * PI; const neck = 1 - .48 * g(v, .22, .2) * (s.long ? .8 : 1); return [r * Math.pow(sin(f), .82) * neck * (1 + .12 * g(v, .7, .22)), cos(f) * .56 * long]; };
  }
  if (s.kind === 'long') {
    const len = s.len || 1.2, r = s.r || .15, tp = s.taper || 0, bulb = s.bulb;
    return v => { const e = Math.pow(sin(PI * Math.min(.999, Math.max(.001, v))), .32); let k = 1 - tp * .86 * v; if (s.taperT) k = .55 + .6 * v - .75 * v * v * v; if (bulb) k = .55 + .5 * Math.pow(v, 1.3); return [r * e * k, (.5 - v) * len]; };
  }
  if (s.kind === 'scales' || s.kind === 'corn') { const r = s.r || .28, h = s.h || 1; return v => [r * Math.pow(sin(PI * Math.max(.001, Math.min(.999, v))), s.cone ? .5 : .55) * (s.cone ? .25 + .85 * v : 1), (.5 - v) * h]; }
  const r = s.r || .45, sy = s.sy || 1;
  return v => {
    const f = v * PI, q = sin(f); let y = r * sy * cos(f);
    if (s.dimT && v < .5) y -= s.dimT * r * g(q, 0, .4); if (s.dimB && v > .5) y += s.dimB * r * g(q, 0, .4);
    if (s.tip && v < .5) y += s.tip * r * g(q, 0, .2); if (s.nip) y += s.nip * r * .28 * (v < .5 ? 1 : -1) * g(q, 0, .22); if (s.tail && v > .5) y -= s.tail * r * 1.3 * g(q, 0, .13);
    if (s.taperX) y *= 1; return [r * q, y];
  };
}
const ROUNDY = new Set(['round', 'pear', 'long', 'scales', 'corn', 'berry', 'fig', 'garlic', 'coco', 'egg', 'cherry', 'knob', 'star5']);
const sil = b => profileOf(ROUNDY.has(b.shape.kind) && !['berry', 'fig', 'garlic', 'coco', 'egg', 'cherry', 'knob', 'star5'].includes(b.shape.kind) ? b.shape : { kind: 'round', r: { berry: .24, fig: .32, garlic: .32, coco: .5, egg: .3, cherry: .18, knob: .28, star5: .34 }[b.shape.kind] || .36, sy: b.shape.kind === 'egg' ? 1.25 : 1 });

function skinFn(s, skin, flesh, R) {
  const lite = tune(skin, .09, .95), dark = tune(skin, -.08, 1.02), sd = R() * 40, red = labMix([[skin, .35], [hex('#d0301c'), .65]]);
  return (u, v, x, y, z) => {
    let c = mix(dark, lite, fbm(x * 3 + sd, y * 3, z * 3)); const a = u * TAU;
    if (s.streak) c = mix(c, tune(skin, .2, .8), Math.max(0, noise(a * 5 + sd, v * 1.6, 2) - .5) * 1.5);
    if (s.blush) c = mix(c, red, Math.pow(Math.max(0, cos(a - 1.1)), 1.6) * .75 * (.6 + .4 * noise(x * 4, y * 4, z * 4)));
    if (s.stripes) c = mix(c, tune(skin, .22, .8), Math.pow(.5 + .5 * sin(a * 11 + 3 * fbm(x * 4, y * 5, z * 4)), 3));
    if (s.net) { const q = Math.abs(noise(x * 9, y * 9, z * 9) - .5); c = q < .07 ? tune(skin, .16, .6) : c; }
    if (s.topC) c = mix(hex(s.topC), c, Math.max(0, Math.min(1, (v - .32) * 5 + noise(x * 6, y * 6, z * 6) - .5)));
    if (s.bloom) c = mix(c, hex('#b8b8d0'), .28 * fbm(x * 5, y * 5, z * 5) * (v < .6 ? 1 : .4));
    if (s.veins) c = mix(c, tune(skin, -.12), Math.pow(.5 + .5 * sin(a * 15), 6) * .5);
    if (s.rings) c = mix(c, tune(skin, -.13), Math.pow(.5 + .5 * sin(v * 60 + noise(a, v * 9, 1) * 3), 8) * .6);
    if (s.bark || s.rough) c = mix(c, tune(skin, -.16), fbm(x * 9, y * 14, z * 9) * .8);
    if (s.eyes && noise(x * 7 + sd, y * 7, z * 7) > .8) c = tune(skin, -.2);
    if (s.tipc && v > .9) c = dark;
    if (s.dimT && v < .09) c = mix(LEAF, c, v / .09);
    return c;
  };
}
export const isSmall = b => small(b);
const surfOf = s => s.gloss ? [.2, .3, .06] : s.fuzz ? [.85, .4, .3] : s.pores ? [.4, .35, .55] : s.bark || s.rough || s.lump ? [.88, .1, .9] : s.net ? [.75, .2, .8] : s.soft ? [.42, .5, .12] : [.34, .3, .16];

// Whole round / long solids. arc < 1 gives a half or wedge with cut faces.
function solid(M, b, sc, skin, flesh, R, { arc = 1, m = null } = {}) {
  const s = b.shape, P = sil(b), from = M.count, sd = R() * 50, long = s.kind === 'long', facets = s.facets;
  const sx = s.sx || 1, bend = s.bend || 0, L = s.len || 1;
  const warp = (x, y, z) => { if (bend) { const k = y / L; x += bend * L * .5 * (k * k - .08); } if (s.skew) x += s.skew * (y > 0 ? y * y : -y * y * .5) * 1.4; return [x * sx, y, z]; };
  const rad = (v, a, r) => {
    let k = 1; if (s.lobes) k -= s.dep * 2 * Math.pow(.5 + .5 * cos(a * s.lobes), 1.6) * Math.min(1, r * 6);
    if (s.crease) k -= .07 * g(((a + PI) % TAU) - PI, 0, .25); if (s.lump) k += s.lump * (fbm(cos(a) * 1.6 + sd, v * 3, sin(a) * 1.6) - .5) * 2;
    if (s.bump) k += s.bump * (noise(a * 9, v * 26, 1) - .5) * 2; if (facets) k *= 1 - .07 * Math.pow(Math.abs(sin(a * facets / 2)), 3);
    if (s.ribs) k *= 1 - (s.ribd || .05) * Math.pow(Math.abs(sin(a * s.ribs / 2 + .5)), 4) * 1.4; if (s.warts) k += .2 * Math.max(0, noise(a * 5, v * 22, 3) - .5); if (s.wrinkle) k -= .3 * Math.pow(Math.abs(noise(a * 3, v * 16, 3) - .5), .7) * .8;
    if (s.links) k *= 1 - .42 * g((v * s.links) % 1, 1, .08) - .42 * g((v * s.links) % 1, 0, .08); return k;
  };
  const nu = arc === 1 ? (s.lobes || s.ribs ? 56 : 36) : Math.max(8, Math.round(36 * arc)), nv = long ? 30 : 26;
  M.surface(nu, nv, (u, v) => { const a = u * TAU * arc, [r0, y] = P(v), r = r0 * rad(v, a, r0); return warp(cos(a) * r, y, sin(a) * r); }, { wrap: arc === 1, col: skinFn(s, skin, flesh, R), surf: surfOf(s) });
  if (arc < 1) {
    const sec = sectionColor(b, skin, flesh), rm = Math.max(...[.2, .35, .5, .65, .8].map(v => P(v)[0])), ym = P(0.02)[1];
    for (const side of [0, 1]) {
      const a = side ? TAU * arc : 0;
      if (side && arc === .5) continue;
      const lo = arc === .5 ? -1 : 0;
      M.surface(26, 26, (u, v) => { const [r0, y] = P(v), t = lo + (1 - lo) * u, aa = t < 0 ? PI : a; const r = Math.abs(t) * r0 * rad(v, aa, r0) * .995; return warp(cos(aa) * r, y, sin(aa) * r); },
        { col: (u, v) => { const [r0] = P(v), t = lo + (1 - lo) * u; const rx = Math.abs(t) * r0 / rm, ry = (v - .5) * 2; const rr = long ? Math.abs(t) : Math.min(1, Math.max(Math.hypot(rx, long ? 0 : ry * .94), Math.pow(Math.abs(t), 7))); return sec(rr, Math.atan2(ry, t * r0 / rm + 1e-5) + TAU); }, surf: [.22, .45, .2], flip: !!side });
    }
  }
  // tops and tails
  if (arc === 1) {
    const [, y0] = P(.02), top = warp(0, y0, 0);
    if (s.stem) M.tube(t => [top[0] + .06 * t * t * s.stem, top[1] - .04 + t * .2 * s.stem, .03 * t], t => .022 * s.stem * (1.3 - .5 * t), { nu: 7, nv: 6, col: s.lobes > 6 ? hex('#7a8a48') : STEM, surf: MATTE });
    if (s.calyx) for (let i = 0; i < (s.calyx === 2 ? 4 : 5); i++) M.leaf(s.r * (s.calyx === 2 ? .7 : .62), s.r * (s.calyx === 2 ? .3 : .09), { bend: s.calyx === 2 ? .5 : .9, col: s.calyx === 2 ? hex('#8a8a50') : LEAF, m: T(top[0], top[1] + .02, top[2], 1.2 + j(R, .15), i * TAU / (s.calyx === 2 ? 4 : 5) + j(R, .2), 0), nv: 8, nu: 4 });
    if (s.calyx) M.tube(t => [top[0] + .03 * t, top[1] + t * .12, 0], () => .016, { nu: 6, nv: 4, col: LEAF });
    if (s.cap) { M.ball(s.r * (s.bulb ? .62 : .8), { nu: 14, nv: 8, sy: .5, col: tune(LEAF, -.03), surf: MATTE, m: T(...warp(0, y0 - s.r * .02, 0)) }); M.tube(t => { const q = warp(0, y0, 0); return [q[0] - .05 * t, q[1] + t * .17, q[2]]; }, () => s.r * .16 + .01, { nu: 7, nv: 5, col: tune(LEAF, -.05) }); }
    if (s.tops) for (let i = 0; i < 6; i++) M.leaf(.45 + R() * .25, .05, { bend: .5 + R() * .6, lobe: .9, col: LEAF, m: T(0, y0 - .04, 0, j(R, .5), i * 1.05, j(R, .3)), nv: 12, nu: 4 });
    if (s.leafT) for (let i = 0; i < s.leafT; i++) M.leaf(.34 + R() * .2, .11, { bend: .7 + R() * .5, col: LEAF, m: T(0, y0 - .03, 0, j(R, .35), i * TAU / s.leafT + j(R, .5), j(R, .3)) });
    if (s.crownT) for (let i = 0; i < 6; i++) M.leaf(.17 * s.crownT, .05, { bend: .2, col: tune(skin, -.06), m: T(0, y0 - .02, 0, .35, i * TAU / 6, 0), nv: 5, nu: 4 });
    if (s.tips) for (const v of [.01, .99]) M.ball(s.r * .3, { nu: 8, nv: 6, sy: 1.6, col: hex('#4a3a1c'), m: T(...warp(0, P(v)[1] * 1.01, 0)) });
    if (s.roots) for (let i = 0; i < 14; i++) { const a = R() * TAU; M.tube(t => [cos(a) * .1 * t * 2, -s.r * (s.sy || 1) * .92 - .05 * t, sin(a) * .1 * t * 2], t => .009 * (1 - t * .7), { nu: 5, nv: 4, col: hex('#a89468') }); }
    if (s.crownL) for (let k = 0; k < 3; k++) for (let i = 0; i < 9; i++) M.leaf(.5 - k * .07, .06, { bend: 1.1 - k * .4, fold: .5, col: hex('#4c7a44'), m: T(0, y0 - .06, 0, .1, i * TAU / 9 + k * .35, 0), nu: 4, nv: 7 });
    if (s.nubs) for (let i = 0; i < 7; i++) { const a = i * TAU / 7; M.tube(t => [cos(a) * s.r * (.7 + t * .4), s.r * .4 + t * .3, sin(a) * s.r * (.7 + t * .4)], t => .03 * (1 - .4 * t), { nu: 6, nv: 4, col: skin }); }
    if (s.leafs) for (let i = 0; i < 3; i++) M.leaf(.3, .16, { bend: .9, col: LEAF, m: T(0, y0, 0, .2, i * 2.1, 0) });
    if (s.spikes) for (let i = 0; i < 170; i++) { const v = (i + .5) / 170, a = i * 2.39996, f = Math.acos(1 - 2 * v), rr = s.r; M.lathe([[0, .055], [.028, 0]], { nu: 5, col: tune(skin, j(R, .05)), surf: MATTE, m: T(sin(f) * cos(a) * rr, cos(f) * rr * s.sy, sin(f) * sin(a) * rr, f, PI / 2 - a, 0) }); }
  }
  if (sc !== 1) M.transform(T(0, 0, 0, 0, 0, 0, sc), from);
  if (m) M.transform(m, from);
}

// ---------- small pieces for heaps ----------
const seedCache = new Map();
export function grain(el, col, surf = [.45, .3, .3], opt = {}) {
  const key = el + col.map(x => x.toFixed(3)) + surf + JSON.stringify(opt);
  let M = seedCache.get(key); if (M) return M;
  M = new Mesh(); const nu = 9, nv = 7, dark = tune(col, -.1), lite = tune(col, .06);
  const c = (u, v, x, y, z) => mix(dark, lite, noise(x * 5 + 3, y * 5, z * 5));
  switch (el) {
    case 'sphere': case 'chick': M.ball(.5, { nu: 11, nv: 8, col: c, surf, lump: opt.wrinkle ? .22 : 0, ls: 5 }); if (el === 'chick') M.lathe([[0, .68], [.12, .46]], { nu: 7, col, surf }); if (opt.crown) M.lathe([[.17, .52], [.12, .44], [0, .45]], { nu: 8, col: tune(col, -.12), surf, both: true }); if (opt.cap2) M.ball(.42, { nu: 9, nv: 5, sy: .3, col: hex('#d8b888'), surf: MATTE, m: T(0, -.4, 0) }); break;
    case 'bean': M.surface(12, 9, (u, v) => { const a = u * TAU, f = v * PI, s = sin(f); return [cos(f) * .72, sin(a) * s * .4 + .18 * sin(f) - .1, cos(a) * s * .36]; }, { wrap: true, col: c, surf, flip: false }); M.fixWind?.(); break;
    case 'grain': M.ball(.5, { nu: 7, nv: 7, sx: 1.35, sy: .42, sz: .42, col: c, surf }); break;
    case 'drop': M.surface(8, 7, (u, v) => { const a = u * TAU, f = v * PI, s = sin(f) * (1 - .45 * v); return [cos(f) * .6, sin(a) * s * .25, cos(a) * s * .42]; }, { wrap: true, col: c, surf }); break;
    case 'almond': M.surface(10, 8, (u, v) => { const a = u * TAU, f = v * PI, s = sin(f) * (1.15 - .75 * v); return [cos(f) * .7, sin(a) * s * (opt.flat ? .16 : .28), cos(a) * s * .5]; }, { wrap: true, col: c, surf }); break;
    case 'disc': M.ball(.5, { nu: 9, nv: 6, sy: .42, col: c, surf }); break;
    case 'flake': M.surface(10, 2, (u, v) => { const t = u * TAU; return [cos(t) * .5 * v, .09 * sin(t * 2) * v, sin(t) * .42 * v]; }, { wrap: true, col: c, surf, both: true }); break;
    case 'tetra': M.box(.8, .8, .8, { round: .8, nu: 6, nv: 4, col: c, surf, lump: .3 }); break;
    case 'brain': M.surface(18, 12, (u, v) => { const a = u * TAU, f = v * PI, s = sin(f), k = .5 * (1 + .22 * sin(a * 7 + 5 * fbm(cos(a) * 2, v * 6, sin(a) * 2)) * s) * (1 - .22 * g(Math.abs(sin(a)), 0, .22)); return [cos(a) * s * k * 1.2, cos(f) * k * .7, sin(a) * s * k]; }, { wrap: true, col: (u, v, x, y, z) => mix(dark, lite, Math.hypot(x, y, z) * 1.8), surf: [.6, .2, .5] }); break;
    case 'cashew': M.tube(t => { const a = -.9 + t * 3.4; return [cos(a) * .42, 0, sin(a) * .42]; }, t => .2 * Math.pow(sin(PI * Math.min(.98, Math.max(.02, t))), .4) * (1.15 - .4 * t), { nu: 9, nv: 12, col: c, surf }); break;
    case 'pist': M.ball(.42, { nu: 9, nv: 7, sx: 1.2, sy: .8, col: hex('#98b04c'), surf }); for (const q of [1, -1]) M.surface(8, 8, (u, v) => { const a = (.08 + u * .84) * PI * q, f = v * PI, s = sin(f); return [cos(f) * .64, sin(a) * s * .44 + q * .06, cos(a) * s * .44]; }, { col: c, surf, both: true }); break;
    case 'peanut': M.surface(12, 14, (u, v) => { const a = u * TAU, f = v * PI, s = Math.pow(sin(f), .6) * (1 - .34 * g(v, .5, .16)) * (1 + .05 * sin(a * 6) * sin(v * 26)); return [cos(f) * .78, sin(a) * s * .36, cos(a) * s * .36]; }, { wrap: true, col: c, surf: [.8, .1, .7] }); break;
    case 'chest': M.surface(14, 10, (u, v) => { const a = u * TAU, f = v * PI, s = sin(f); return [cos(a) * s * .52, cos(f) * .46 + .16 * g(s, 0, .3) * (v < .5 ? 1 : 0), sin(a) * s * .4]; }, { wrap: true, col: (u, v) => v > .8 ? hex('#c8a878') : c(u, v, u, v, 0), surf: [.2, .2, .1] }); break;
    case 'coffee': M.surface(12, 9, (u, v) => { const a = u * TAU, f = v * PI, s = sin(f), y = sin(a) * s; return [cos(f) * .6, y > 0 ? y * .38 - .12 * g(cos(a), 0, .18) * s : y * .1, cos(a) * s * .44]; }, { wrap: true, col: (u, v) => g(cos(u * TAU), 0, .16) > .5 && sin(u * TAU) > 0 ? tune(col, -.12) : c(u, v, u * 3, v * 3, 0), surf: [.25, .15, .2] }); break;
    case 'pod': M.surface(12, 10, (u, v) => { const a = u * TAU, f = v * PI, s = Math.pow(sin(f), .8) * (1 - .1 * Math.pow(Math.abs(sin(a * 1.5)), 2)); return [cos(f) * .75, sin(a) * s * .3, cos(a) * s * .3]; }, { wrap: true, col: (u, v) => mix(c(u, v, u, v, 1), dark, Math.pow(Math.abs(sin(u * 30)), 6) * .5), surf: [.7, .2, .5] }); break;
  }
  if (seedCache.size > 300) seedCache.clear();
  seedCache.set(key, M); return M;
}

// ---------- vessels ----------
const PORC = hex('#f3f4ef'), COPPER = hex('#b8643a'), BRASS = hex('#c79a45');
export function vessel(F, kind, col, R, { fill = .72, sc = 1 } = {}) {
  const S = F.solid, G = F.glass ||= new Mesh(), liq = (u, v, x, y, z) => mix(col, tune(col, .07), noise(x * 5, y * 4, z * 5)), LS = [.12, .4, .03], s0 = S.count, g0 = G.count, glass = hex('#dfeee8');
  const body = (pts, y0, y1) => { // liquid inside glass
    const inn = []; for (const [r, y] of pts) if (y <= y1 && y >= y0) inn.push([Math.max(0, r - .02), y]);
    const rt = interp(pts, y1) - .02; S.lathe([[0, y1], [rt * .6, y1], [rt, y1 + .005], [rt, y1 - .01], ...inn, [0, y0 + .015]], { nu: 32, col: liq, surf: LS });
  };
  const interp = (pts, y) => { for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; if ((a[1] >= y && b[1] <= y)) return a[0] + (b[0] - a[0]) * ((a[1] - y) / Math.max(1e-6, a[1] - b[1])); } return pts[pts.length - 1][0]; };
  if (kind === 'bottle') {
    const p = [[.075, 1.16], [.085, 1.12], [.075, 1.08], [.075, .86], [.11, .78], [.22, .68], [.25, .58], [.25, .06], [.22, .01], [0, 0]];
    G.lathe(p, { nu: 32, col: glass, surf: [.05, 0, 0], sub: 2 }); body(p, .02, .7 * fill + .12); S.lathe([[0, 1.28], [.075, 1.28], [.08, 1.1], [.055, 1.0], [0, 1]], { nu: 16, col: hex('#a87c4c'), surf: MATTE });
    S.surface(20, 2, (u, v) => { const a = (.14 + u * .72) * PI; return [cos(a) * .256, .46 - v * .26, sin(a) * .256]; }, { col: (u, v) => v === .5 && u > .25 && u < .75 ? tune(col, -.1) : hex('#f6f3e6'), surf: MATTE, flip: true, both: true });
  } else if (kind === 'jar') {
    const p = [[.27, .82], [.29, .78], [.26, .72], [.33, .62], [.35, .52], [.35, .08], [.31, .01], [0, 0]];
    G.lathe(p, { nu: 36, col: glass, surf: [.05, 0, 0], sub: 2 }); body(p, .02, .62 * fill + .1); S.lathe([[0, .93], [.27, .93], [.3, .9], [.3, .79], [.27, .78]], { nu: 32, col: BRASS, surf: [.25, 0, .1] });
  } else if (kind === 'milk') {
    const p = [[.13, .98], [.15, .95], [.13, .9], [.13, .8], [.27, .58], [.29, .46], [.29, .06], [.25, .01], [0, 0]];
    G.lathe(p, { nu: 34, col: glass, surf: [.05, 0, 0], sub: 2 }); body(p, .02, .82 * fill + .08); S.lathe([[0, 1.02], [.12, 1.02], [.155, .99], [.15, .94]], { nu: 24, col: hex('#8c1d4f'), surf: [.35, 0, .1] });
  } else if (kind === 'honey') {
    const p = [[.2, .72], [.22, .69], [.2, .65], [.34, .5], [.37, .34], [.34, .14], [.24, .01], [0, 0]];
    G.lathe(p, { nu: 36, col: glass, surf: [.05, 0, 0], sub: 3 }); body(p, .02, .5); S.tube(t => [.12 - t * .05, .35 + t * .75, .02], () => .022, { nu: 8, nv: 4, col: hex('#b88850'), surf: MATTE });
    for (let i = 0; i < 5; i++) S.ball(.085 - Math.abs(i - 2) * .012, { nu: 12, nv: 6, sy: .28, col: hex('#b88850'), surf: MATTE, m: T(.12, .3 + i * .045, .02) });
  } else if (kind === 'glass') {
    const p = [[.26, .86], [.25, .6], [.23, .3], [.21, .05], [.19, 0], [0, 0]];
    G.lathe(p, { nu: 32, col: glass, surf: [.03, 0, 0], sub: 3 }); body(p, .04, .66);
  } else if (kind === 'wine') {
    const p = [[.2, 1.05], [.25, .9], [.27, .76], [.22, .62], [.1, .53], [.03, .5]];
    G.lathe(p, { nu: 32, col: glass, surf: [.03, 0, 0], sub: 3 }); G.lathe([[.025, .52], [.022, .3], [.03, .06], [.18, .015], [.2, 0]], { nu: 24, col: glass, surf: [.03, 0, 0], sub: 2 }); body(p, .52, .82);
  } else if (kind === 'teacup' || kind === 'cup') {
    S.lathe([[.31, .42], [.32, .43], [.33, .42], [.31, .28], [.24, .12], [.15, .06], [.15, .02], [0, .02]], { nu: 40, col: (u, v) => v < .2 ? hex('#2d6a78') : PORC, surf: [.16, .15, .02], sub: 2 }); S.lathe([[.31, .42], [.29, .3], [.22, .14], [0, .1]], { nu: 40, col: PORC, surf: [.16, .15, .02], flip: true, sub: 2 });
    S.disc(.295, { y: .36, col: () => col, surf: LS, nv: 4 }); S.tube(t => { const a = -1.2 + t * 2.5; return [.3 + cos(a) * .13, .24 + sin(a) * .12, 0]; }, () => .024, { nu: 8, nv: 14, col: PORC, surf: [.16, .1, 0] });
    if (kind === 'teacup') S.lathe([[.1, .03], [.36, .035], [.5, .075], [.51, .065], [.36, .01], [0, .005]], { nu: 40, col: PORC, surf: [.16, .15, 0], sub: 2 });
  } else if (kind === 'pot') {
    S.lathe([[.44, .5], [.455, .51], [.46, .5], [.45, .1], [.42, .03], [.36, 0], [0, 0]], { nu: 44, col: (u, v, x, y, z) => mix(COPPER, tune(COPPER, -.08), noise(x * 3, y * 9, z * 3)), surf: [.22, 0, .12], sub: 2 }); S.lathe([[.44, .5], [.43, .2]], { nu: 44, col: hex('#c8c4bc'), surf: [.3, 0, 0], flip: true });
    S.disc(.435, { y: .4, col: () => col, surf: LS, nv: 4 }); for (const q of [1, -1]) S.tube(t => { const a = (t - .5) * 2.6; return [q * (.44 + cos(a) * .13), .4, sin(a) * .13]; }, () => .024, { nu: 8, nv: 14, col: BRASS, surf: [.25, 0, 0] });
  } else if (kind === 'jug') {
    S.surface(44, 22, (u, v) => { const a = u * TAU; const y = .95 - v * .95; let r = .2 + .12 * g(y, .3, .36) - .04 * g(y, .75, .12) + .05 * g(y, .95, .1); if (v > .97) r *= (1 - v) / .03; const sp = g(((a + PI) % TAU) - PI, 0, .35) * g(y, .95, .16) * .14; return [cos(a) * (r + sp), y, sin(a) * (r + sp)]; }, { wrap: true, col: (u, v) => v > .42 && v < .56 ? hex('#2d6a78') : PORC, surf: [.16, .15, .02], both: true });
    S.disc(.19, { y: .8, col: () => col, surf: LS, nv: 3 }); S.tube(t => { const a = PI * .55 + t * 2.9; return [-.24 + cos(a) * .19, .52 + sin(a) * .26, 0]; }, () => .032, { nu: 9, nv: 18, col: PORC, surf: [.16, .1, 0] });
  } else if (kind === 'ladle' || kind === 'spoon') {
    const r = kind === 'ladle' ? .3 : .24, d = kind === 'ladle' ? .8 : .42, y = r * d + .02; const metal = hex('#c9c8c2');
    S.surface(32, 10, (u, v) => { const a = u * TAU, f = PI / 2 * v; return [cos(a) * cos(f) * r * 1.15, y - sin(f) * r * d, sin(a) * cos(f) * r]; }, { wrap: true, col: metal, surf: [.18, 0, 0], both: true });
    S.surface(32, 4, (u, v) => { const a = u * TAU; return [cos(a) * v * r * 1.12, y - .015 + .03 * (1 - v * v), sin(a) * v * r * .97]; }, { wrap: true, col: () => col, surf: LS });
    S.tube(t => kind === 'ladle' ? [-.32 - .22 * t, y + t * .95, -.12 * t] : [-.26 - .75 * t, y + .16 * sin(t * PI) + .1 * t, -.2 * t], t => .024 + .012 * t, { nu: 8, nv: 12, col: metal, surf: [.18, 0, 0] });
  } else if (kind === 'dropper') {
    const p = [[.07, .52], [.08, .48], [.19, .4], [.2, .34], [.2, .04], [.17, 0], [0, 0]]; G.lathe(p, { nu: 26, col: glass, surf: [.05, 0, 0], sub: 2 }); body(p, .02, .3);
    S.lathe([[0, .86], [.05, .84], [.06, .74], [.045, .64], [.08, .62], [.08, .5]], { nu: 18, col: hex('#8c1d4f'), surf: [.6, .1, 0] }); S.ball(.055, { nu: 12, nv: 9, sy: 1.35, col: () => col, surf: LS, m: T(.42, .07, .2) }); S.ball(.035, { nu: 10, nv: 8, sy: 1.2, col: () => col, surf: LS, m: T(.34, .04, .34) });
  } else if (kind === 'mist') {
    const p = [[.09, .62], [.24, .52], [.28, .36], [.24, .12], [.15, .02], [0, 0]]; G.lathe(p, { nu: 30, col: glass, surf: [.05, 0, 0], sub: 3 }); body(p, .03, .36);
    S.lathe([[0, .8], [.08, .8], [.1, .76], [.1, .6]], { nu: 18, col: BRASS, surf: [.22, 0, 0] }); S.tube(t => [.05 + t * .22, .72, 0], () => .025, { nu: 8, nv: 4, col: BRASS, surf: [.22, 0, 0] }); S.ball(.11, { col: hex('#8c1d4f'), surf: [.6, .1, .2], m: T(-.26, .72, 0) }); S.tube(t => [-.2 + t * .14, .72, 0], () => .02, { nu: 7, nv: 3, col: BRASS });
    for (let i = 0; i < 26; i++) { const t = R(); S.ball(.008 + .012 * R(), { nu: 6, nv: 5, col: () => col, surf: LS, m: T(.34 + t * .4, .74 + j(R, .22) * t, j(R, .25) * t) }); }
  } else if (kind === 'smallbowl') {
    S.lathe([[.43, .32], [.445, .33], [.455, .315], [.4, .16], [.26, .05], [.18, .03], [.17, 0], [0, 0]], { nu: 44, col: (u, v) => v < .22 ? hex('#1f5c4d') : PORC, surf: [.18, .12, .03], sub: 2 }); S.lathe([[.43, .32], [.38, .18], [.24, .08], [0, .06]], { nu: 44, col: PORC, surf: [.18, .12, .03], flip: true, sub: 2 });
  }
  S.keep ||= new Set(); for (let i = s0; i < S.count; i++) if (S.s[i * 3 + 1] < .36) S.keep.add(i);
  if (sc !== 1) { S.transform(T(0, 0, 0, 0, 0, 0, sc), s0); G.transform(T(0, 0, 0, 0, 0, 0, sc), g0); }
}
// A swirl of something soft in a bowl.
export function swirl(F, col, R, { lumpy = 0, y = .2, r = .4, h = .26 } = {}) {
  const c2 = tune(col, .07), c3 = tune(col, -.08);
  F.solid.surface(56, 26, (u, v) => { const a = u * TAU, q = 1 - v, w = sin(a * 1 - v * 17); return [cos(a) * v * r, y + h * Math.pow(q, 1.2) * .8 + .035 * w * sin(PI * Math.min(1, v * 1.1)) + lumpy * .08 * noise(cos(a) * v * 12, sin(a) * v * 12, 2) + .02, sin(a) * v * r]; },
    { wrap: true, col: (u, v) => { const w = .5 + .5 * sin(u * TAU - v * 17); return mix(c3, c2, w); }, surf: [.24, .4, .12] });
}
export function powderHeap(M, col, R, { r = .5, h = .42, grainy = 0, cry = 0, m } = {}) {
  const sd = R() * 90, a1 = tune(col, -.07), a2 = tune(col, .06), from = M.count;
  M.surface(54, 26, (u, v) => { const a = u * TAU, q = v; const k = 1 + .12 * (fbm(cos(a) * 1.4 + sd, 2, sin(a) * 1.4) - .5) * 2; let y = h * Math.pow(Math.max(0, 1 - q), 1.15) + .03 * (1 - q); y += (fbm(cos(a) * q * 7 + sd, 1, sin(a) * q * 7) - .5) * .06 * (1 - q * .6); if (q > .97) y = 0; return [cos(a) * q * r * k, Math.max(0, y), sin(a) * q * r * k]; },
    { wrap: true, col: (u, v, x, y, z) => mix(a1, a2, noise(x * 22, y * 22, z * 22)), surf: [cry ? .35 : .95, .15, grainy || cry ? 1.6 : .9] });
  if (grainy || cry) { const gr = grain(cry ? 'tetra' : 'sphere', tune(col, .05), cry ? [.12, .6, .1] : [.7, .2, .4]); for (let i = 0; i < 90; i++) { const q = Math.sqrt(R()) * 1.12, a = R() * TAU; M.stamp(gr, T(cos(a) * q * r, h * Math.max(0, Math.pow(Math.max(0, 1 - q), 1.15)) + .012, sin(a) * q * r, R() * 6, R() * 6, 0, .02 + R() * (cry ? .035 : .015)), .8 + R() * .3); } }
  if (m) M.transform(m, from);
}
export function cushion(M, tmpl, n, s, rad, h, R, { ax = 1, tint = .22, fl = 1, ring = 0, y0 = 0, flatLie = 0 } = {}) {
  for (const [x, y, z] of mound(n, rad, h, R, { flat: fl, ring })) M.stamp(tmpl, T(x + j(R, s * .2), y0 + y + s * .32, z + j(R, s * .2), flatLie ? j(R, .5) : R() * TAU, R() * TAU, flatLie ? j(R, .5) : j(R, ax), s * (.88 + R() * .24)), 1 - tint / 2 + R() * tint);
}

// ---------- whole foods that are not round ----------
const herbLeaf = (M, col, s, R) => {
  const l = s.lf || .18, w = s.thin ? l * .12 : s.round ? l * .42 : l * .32, n = s.dense ? 13 : 8, H = .95;
  for (let k = 0; k < (s.dense ? 5 : 4); k++) {
    const az = k * 1.5 + R() * .5, lean = .2 + .32 * R(), H1 = H * (.72 + .3 * R());
    const st = t => [cos(az) * lean * t * t * .9 + cos(az) * .05, t * H1, sin(az) * lean * t * t * .9 + sin(az) * .05];
    M.tube(st, t => .014 * (1 - .5 * t), { nu: 6, nv: 9, col: tune(col, .04, .8), surf: LEAFY });
    if (s.sp) { for (let i = 0; i < 16; i++) { const t = .55 + .45 * i / 16, p = st(t), a = i * 2.4; M.ball(.036, { nu: 7, nv: 5, sy: 1.4, col: tune(col, j(R, .06)), surf: MATTE, m: T(p[0] + cos(a) * .035, p[1], p[2] + sin(a) * .035) }); } for (let i = 0; i < 5; i++) { const p = st(.1 + i * .09); M.leaf(.22, .015, { bend: .4, col: hex('#8a9c80'), m: T(...p, .6, i * 2.4, 0), nv: 4, nu: 2 }); } continue; }
    for (let i = 0; i < n; i++) {
      const t = .22 + .78 * (i + .5) / n, p = st(t), a = i * 2.4 + k; const sz = (1 - .35 * t) * (.8 + .4 * R());
      if (s.needle) { for (let q = 0; q < 6; q++) M.leaf(.17, .009, { bend: .15, col: tune(col, j(R, .04)), m: T(...p, .75, a + q * 1.05, 0), nv: 3, nu: 2 }); }
      else if (s.feath) { for (let q = 0; q < 9; q++) M.leaf(.2 * sz + .05, .006, { bend: .5, col: tune(col, j(R, .04)), m: T(...p, .9 + j(R, .5), a + j(R, .7), j(R, .7)), nv: 3, nu: 2 }); }
      else if (s.lobed) for (let q = -1; q <= 1; q++) M.leaf(l * sz * (q ? .8 : 1), l * .33 * sz, { bend: .6, lobe: .35, ruf: .5, col: tune(col, j(R, .04)), m: T(...p, .95 + j(R, .3), a, q * .8), nv: 7, nu: 4 });
      else M.leaf(l * sz * 1.15, w * sz, { bend: s.puff ? 1.1 : .7, fold: s.puff ? -.35 : .2, ruf: s.tooth ? .35 : 0, rufN: 7, col: tune(col, j(R, .04)), m: T(...p, .85 + j(R, .35), a, 0), nv: s.lf < .13 ? 4 : 8, nu: s.lf < .13 ? 2 : 6, surf: [.42, .5, .3] });
    }
  }
};
function whole(F, b, skin, flesh, sc, R, amount = 1) {
  const s = b.shape, M = F.solid, n = s.n || 1, wood = hex('#7a4a28');
  const place = (cnt, fn) => { // set several items on the shelf
    if (cnt === 1) return fn(0, 0, 0, 0);
    const spots = { 2: [[-.34, 0, -.05], [.32, 0, .1]], 3: [[-.42, 0, -.08], [.4, 0, -.06], [0, 0, .3]] }[cnt];
    if (spots) spots.forEach((p, i) => fn(p[0], p[1], p[2], i)); else for (let i = 0; i < cnt; i++) { const lay = i < Math.ceil(cnt * .65) ? 0 : 1, m = lay ? cnt - Math.ceil(cnt * .65) : Math.ceil(cnt * .65), k = lay ? i - Math.ceil(cnt * .65) : i, a = k * TAU / m + .4 + lay; fn(cos(a) * (lay ? .2 : .42), lay, sin(a) * (lay ? .14 : .3), i); }
  };
  switch (s.kind) {
    case 'round': case 'pear': {
      const P = sil(b), lowest = Math.min(...[...Array(26)].map((_, i) => P(i / 25)[1])), r = s.r || .4, small = n >= 4;
      place(n, (x, l, z, i) => { const k = sc * (n > 1 ? .92 : 1), tl = s.tilt ? (i % 2 ? -s.tilt : s.tilt) + 1.1 : small ? j(R, .7) : j(R, .12); const h = s.sy || 1; const y = s.tilt ? r * .82 : -lowest; solid(M, b, k, skin, flesh, R, { m: T(x * (small ? r / .28 : 1.05), (y * (small ? 1 : 1) + l * r * 1.5) * k, z, small ? j(R, .5) : 0, R() * TAU * (n > 1 ? 1 : 0) + (n === 1 ? -.5 : 0), tl) }); if (s.arils && i === 0) { const gr = grain('drop', flesh, [.08, .7, .02]); for (let q = 0; q < 16; q++) M.stamp(gr, T(.35 + R() * .32, .04, .3 + R() * .22, R() * 6, R() * 6, 0, .085), .85 + R() * .3); } });
      break;
    }
    case 'long': {
      const cnt = Math.max(1, Math.round(n)); const r = s.r, up = s.len > 1.2 ? 1.12 : .95;
      if (cnt === 1) solid(M, b, sc, skin, flesh, R, { m: T(0, r * 1.15, 0, 0, .5, PI / 2 - .12) });
      if (s.holes) { const q = slab(sectionColor(b, skin, flesh), skin, .22, .22, .05); M.stamp(q, T(.3, .2, .42, 1.15, .2, 0)); M.stamp(q, T(-.08, .05, .5, .05, .8, 0)); }
      else for (let i = 0; i < cnt; i++) { const lay = i % 3 === 2 ? 1 : 0; solid(M, b, sc * .95, skin, flesh, R, { m: T(j(R, .08), (r * 1.05 + lay * r * 1.55) * sc, (i - (cnt - 1) / 2) * r * 1.75 * (cnt > 3 ? .85 : 1) * sc, j(R, .4), .35 + j(R, .18), PI / 2 + j(R, .05)) }); }
      break;
    }
    case 'scales': {
      const P = sil(b), rows = s.rows, big = s.globe || s.loose || s.cone; solid(M, b, sc, big ? tune(skin, -.05) : tune(skin, -.12), flesh, R, { m: T(0, (s.h || 1) / 2 * sc, 0) });
      const y0 = (s.h || 1) / 2;
      for (let k = 0; k < rows; k++) { const v = .08 + .86 * (k + .5) / rows, [r, y] = P(v), m = big ? Math.max(4, Math.round(r * (s.loose ? 14 : 22))) : Math.max(5, Math.round(r * 30)); for (let i = 0; i < m; i++) { const a = (i + (k % 2) * .5) * TAU / m;
        if (big) M.leaf((s.loose ? .24 : .3) * (s.cone ? 1.1 : 1), s.loose ? .075 : .12, { bend: s.globe ? -.7 : s.loose ? .5 : -.25, fold: .35, col: mix(skin, s.loose ? LEAF : tune(skin, .1), s.loose ? .15 : R() * .5), col2: s.loose ? LEAF : tune(skin, .1), m: T(cos(a) * r * .97, y0 + y - .1, sin(a) * r * .97, s.loose ? .45 : .1, PI / 2 - a, 0, sc), nv: 7, nu: 4 });
        else { const q = s.soft ? .8 : 1; M.lathe([[0, .045 * q], [.05, .03], [.085 * (.8 + r), 0]], { nu: s.soft ? 9 : 6, col: (u, vv) => mix(vv < .4 ? tune(skin, -.12) : tune(skin, .09), skin, .4), surf: [.6, .2, .4], m: T(cos(a) * r * sc, (y0 + y) * sc, sin(a) * r * sc, PI / 2 - (.5 - v) * 1.4, PI / 2 - a, 0, sc) }); } } }
      if (s.crownL) for (let k = 0; k < 3; k++) for (let i = 0; i < 9; i++) M.leaf(.5 - k * .05, .06, { bend: 1 - k * .35, fold: .5, col: hex('#4c7a44'), m: T(0, (s.h - .03) * sc, 0, .25 - k * .1, i * TAU / 9 + k * .35, 0, sc), nu: 4, nv: 7 });
      break;
    }
    case 'corn': { const k = grain('sphere', skin, [.25, .5, .08]); for (let r = 0; r < 17; r++) for (let i = 0; i < 15; i++) { const v = (r + .5) / 17, rad = .19 * Math.pow(sin(PI * (.12 + v * .86)), .4), a = i * TAU / 15; if (b.varieties.length && R() < .004) continue; M.stamp(k, T(cos(a) * rad, .12 + v * .95, sin(a) * rad, 0, -a, 0, .085, .07, .075), .86 + R() * .24); } M.lathe([[0, 1.1], [.12, 1], [.17, .6], [.17, .1], [0, .05]], { col: CREAM }); for (let i = 0; i < 6; i++) M.leaf(.85, .15, { bend: .8, fold: .4, col: hex('#8cb058'), m: T(cos(i * 1.05) * .06, .02, sin(i * 1.05) * .06, .28, PI / 2 - i * 1.05, 0) }); M.transform(T(-.48, .24, 0, 0, .4, -PI / 2 + .3, 1.05 * sc)); break; }
    case 'berry': place(n, (x, l, z) => { const f = M.count, w = b.varieties, pts = i => .24 * Math.pow(sin(PI * Math.min(.985, .05 + i * .95)), .7) * (1.12 - .6 * i); M.surface(24, 18, (u, v) => { const a = u * TAU, r = v < .02 ? 0 : v > .985 ? 0 : pts(v); return [cos(a) * r, .24 - v * .52, sin(a) * r]; }, { wrap: true, col: (u, v) => mix(skin, tune(skin, .14, .8), g(v, 0, .16)), surf: [.2, .4, .2] }); const sd = grain('drop', hex('#ecc85a'), [.4, .1, .1]); for (let i = 0; i < 54; i++) { const v = .1 + .8 * i / 54, a = i * 2.39996, r = pts(v); M.stamp(sd, T(cos(a) * r * 1.0, .24 - v * .52, sin(a) * r * 1.0, 0, -a, 1.4, .03)); } for (let i = 0; i < 7; i++) M.leaf(.17, .05, { bend: 1.1, col: LEAF, m: T(0, .245, 0, 1.0, i * .9, 0), nv: 5, nu: 4 }); M.tube(t => [.02 * t, .24 + .12 * t, 0], () => .012, { nu: 6, nv: 3, col: LEAF }); M.transform(T(x * .95, (.25 + l * .34) * sc, z * .95, j(R, 1.1), R() * 6, 1.1 + j(R, .7), sc), f); }); break;
    case 'drupe': { const dr = grain('sphere', skin, [.16, .6, .05]); place(n, (x, l, z) => { const f = M.count, H = s.long ? .2 : .14; for (let k = 0; k < (s.long ? 6 : 5); k++) { const v = (k + .5) / (s.long ? 6 : 5), r = .135 * Math.pow(sin(PI * (.2 + v * .75)), .6), m = Math.max(4, Math.round(r * 72)); for (let i = 0; i < m; i++) { const a = (i + k * .5) * TAU / m; M.stamp(dr, T(cos(a) * r, H - v * H * 2, sin(a) * r, 0, 0, 0, .085), .85 + R() * .3); } } M.ball(.12, { nu: 10, nv: 8, sy: H / .13, col: tune(skin, -.15), surf: SALTY }); M.transform(T(x * .85, (.15 + l * .22) * sc, z * .9, j(R, 1.2), R() * 6, j(R, 1.2), sc * 1.12), f); }); break; }
    case 'cherry': place(n, (x, l, z) => { const p = [x * .85, (.17 + l * .26) * sc, z * .9], a = R() * TAU; M.ball(.17 * sc, { col: (u, v, X, Y, Z) => mix(skin, tune(skin, .1), noise(X * 9, Y * 9, Z * 9) * .7), surf: [.1, .35, .02], m: T(...p) }); M.tube(t => [p[0] + cos(a) * .22 * t * t, p[1] + .13 + t * .42, p[2] + sin(a) * .1 * t], t => .012 + .01 * t * t, { nu: 6, nv: 7, col: hex('#6c8a3c') }); }); break;
    case 'cluster': { const gr = new Mesh().ball(.5, { nu: 16, nv: 11, sy: 1.12, col: (u, v, x, y, z) => mix(skin, hex('#c8c8dc'), .22 * noise(x * 5, y * 5, z * 5)), surf: [.16, .7, .03] }); const L = [7, 7, 6, 4, 2, 1]; L.forEach((m, k) => { for (let i = 0; i < m; i++) { const a = i * TAU / m + k * .5, r = m === 1 ? 0 : .11 + m * .032; M.stamp(gr, T(cos(a) * r, 1.0 - k * .165 + j(R, .02), sin(a) * r, 0, 0, 0, s.r * 1.9 * sc * (.92 + R() * .14)), .86 + R() * .28); } }); M.tube(t => [.05 * t, 1.02 + t * .24, 0], t => .02 + .012 * t, { nu: 7, nv: 5, col: wood }); M.leaf(.34, .2, { bend: 1, lobe: .4, ruf: .5, col: LEAF, m: T(0, 1.13, 0, .8, .7, .7) }); M.transform(T(0, .04, 0, .5, 0, .1)); break; }
    case 'fig': place(n, (x, l, z) => { const f = M.count; M.lathe([[0, .42], [.03, .4], [.045, .3], [.12, .2], [.22, .06], [.26, -.08], [.2, -.22], [.06, -.28], [0, -.27]], { nu: 28, sub: 2, lobes: 14, dep: .03, col: (u, v) => mix(tune(skin, .06), skin, .5 + .5 * sin(u * 88) * .5 + v * .3), surf: [.5, .25, .2] }); M.transform(T(x, (.28) * sc, z, j(R, .3), R() * 6, j(R, .35), sc), f); }); break;
    case 'star5': { const f = M.count; M.surface(50, 18, (u, v) => { const a = u * TAU, q = Math.pow(sin(PI * v), .55), r = (.16 + .24 * Math.pow(.5 + .5 * cos(a * 5), 1.1)) * q; return [cos(a) * r, .5 - v, sin(a) * r]; }, { wrap: true, col: (u, v) => mix(skin, tune(skin, .1), .5 + .5 * cos(u * TAU * 5)), surf: [.18, .6, .05] }); M.transform(T(-.15, .32, -.1, 0, .5, PI / 2 - .1, 1.1), f); const sl = new Mesh(); sl.surface(50, 3, (u, v) => { const a = u * TAU, r = (.16 + .24 * Math.pow(.5 + .5 * cos(a * 5), 1.1)) * v; return [cos(a) * r, .03, sin(a) * r]; }, { wrap: true, col: (u, v) => v > .9 ? skin : mix(flesh, WHITE, .3), surf: WET }); sl.surface(50, 1, (u, v) => { const a = u * TAU, r = .16 + .24 * Math.pow(.5 + .5 * cos(a * 5), 1.1); return [cos(a) * r, .03 - v * .06, sin(a) * r]; }, { wrap: true, col: skin, surf: WET }); M.stamp(sl, T(.42, .3, .32, 1.2, .3, 0)); M.stamp(sl, T(.15, .04, .52, 0, .8, 0, .9)); break; }
    case 'stalks': for (let i = 0; i < n; i++) { const a = i * 2.4, rr = Math.sqrt(i / n) * s.r * Math.sqrt(n) * 1.05, x = cos(a) * rr, z = sin(a) * rr * .7, L = s.len * (.9 + R() * .15), sp = .12 + R() * .1; const f = M.count; M.tube(t => [x + x * sp * t * 2.2, t * L, z + z * sp * t], t => s.r * sc * (s.taper ? 1.1 - .75 * t : s.nodes ? .75 + .4 * Math.abs(sin(t * 16)) : 1 - .3 * t) * (s.leafy ? 1 : 1), { nu: s.r < .03 ? 6 : 10, nv: s.nodes ? 26 : 14, col: (u, v) => s.bulbB ? mix(WHITE, skin, Math.max(0, v - .25) * 3) : s.tipS ? mix(skin, tune(skin, -.1), v) : mix(flesh, skin, s.leafy || s.taper ? .2 + v : .75 + .25 * v), surf: [.35, .45, .2] });
      if (s.tipS) { M.ball(s.r * 1.25, { nu: 10, nv: 9, sy: 2.4, col: tune(skin, -.12), surf: MATTE, m: T(x + x * sp * 2.1, L + .02, z + z * sp) }); for (let k = 0; k < 6; k++) M.leaf(.08, .025, { bend: .1, col: tune(skin, -.08), m: T(x + x * sp * 2, L - .1 + k * .025, z + z * sp, .25, k * 2.4, 0), nv: 3, nu: 2 }); }
      if (s.bulbB) M.ball(s.r * 1.7, { nu: 10, nv: 8, sy: 1.2, col: skin === LEAF ? WHITE : mix(WHITE, skin, .06), surf: WET, m: T(x, .05, z) }); if (s.leafy) for (let k = 0; k < 4; k++) M.leaf(.26, .1, { bend: .9, lobe: .5, ruf: .8, col: tune(skin, -.12), m: T(x + x * sp * 2.2, L - .03, z + z * sp, .5 + j(R, .4), R() * 6, j(R, .6)) }); } if (s.len > 1) M.surface(24, 2, (u, v) => { const a = u * TAU, r = s.r * Math.sqrt(n) * 1.55; return [cos(a) * r * 1.05, .42 + v * .07, sin(a) * r * .8]; }, { wrap: true, col: hex('#8c1d4f'), surf: [.6, .1, .3], both: true }); M.transform(T(0, .0, 0, 0, .3, .13)); break;
    case 'pod': for (let i = 0; i < n; i++) { const f = M.count, L = s.knob ? .95 : .72, bn = s.beans || (s.knob ? 5 : 6), w = s.flat ? .085 : s.knob ? .085 : .075; M.surface(12, 34, (u, v) => { const a = u * TAU, e = Math.pow(sin(PI * v), .5), bp = .6 + .4 * Math.abs(sin(v * PI * bn)); const c = (v - .5); return [c * L, cos(a) * w * e * (s.flat ? 1 : .7 + .3 * bp) - .35 * c * c * L, sin(a) * w * e * bp * (s.flat ? .35 : .85)]; }, { wrap: true, col: (u, v, x, y, z) => mix(skin, tune(skin, .09), noise(x * 9, y * 9, z * 9)), surf: s.knob ? [.8, .1, .7] : [.38, .5, .2] }); M.transform(T(j(R, .1), .1 + (i % 3) * .1, (i - n / 2) * .09, j(R, .5), .4 + j(R, .5), j(R, .14), 1.15), f); } break;
    case 'flower': { const small = s.small || n > 2; place(n, (x, l, z) => { const f = M.count, P = s.pet || 5, L = s.big ? .55 : .42; for (let i = 0; i < P; i++) { const q = i / P, lay = s.cup ? q : 0, a = s.cup ? i * 2.39996 : i * TAU / P; const open = s.cup ? .15 + 1.15 * q : s.big ? 1.15 : 1.25; M.leaf(L * (s.cup ? .5 + .5 * q : 1), s.big ? .2 : s.daisy ? .05 : s.lace ? .06 : s.pet > 20 ? .15 : .1, { nu: P > 20 ? 6 : 8, nv: P > 30 ? 8 : 14, tipP: s.cup ? .62 : 1, bend: s.cup ? .5 - .1 * q : .6, fold: s.cup ? -.5 : .15, ruf: s.ruf || s.big || s.lace ? .8 : 0, lobe: s.lace ? .6 : 0, col: tune(skin, j(R, .04)), col2: tune(skin, s.big ? -.12 : .08), m: T(0, .06, 0, open, a, 0), surf: [.55, .7, .25] }); } if (s.daisy) M.ball(.1, { nu: 14, nv: 8, sy: .7, col: flesh, surf: MATTE, m: T(0, .1, 0) }); else if (s.pist) { M.tube(t => [.02 * t, .05 + t * .5, .06 * t], () => .018, { nu: 7, nv: 6, col: hex('#f2c040') }); for (let k = 0; k < 14; k++) M.ball(.018, { nu: 6, nv: 5, col: hex('#f6d860'), m: T(j(R, .05), .3 + R() * .26, j(R, .05) + .04) }); } M.tube(t => [0, .08 - t * .2, -.02], () => .024, { nu: 7, nv: 3, col: LEAF }); M.transform(T(x * (small ? .95 : 1), (small ? .12 + l * .16 : .3) * sc, z, small ? j(R, .5) + .3 : .75, small ? R() * 6 : 0, 0, (small ? .62 : 1.15) * sc), f); }); if (n === 1) for (let i = 0; i < 2; i++) M.leaf(.5, .17, { bend: .5, col: LEAF, m: T(i ? .1 : -.1, .1, -.12, 1.1, i ? 1.2 : -1.2, 0) }); break; }
    case 'umbel': for (let k = 0; k < 3; k++) { const ax = (k - 1) * .3, H = .75 + (k === 1 ? .2 : 0); M.tube(t => [ax * t, t * H, 0], () => .016, { nu: 6, nv: 5, col: LEAF }); const fl = grain('sphere', skin, [.7, .5, .3]); for (let i = 0; i < 90; i++) { const q = Math.sqrt(i / 90) * .27, a = i * 2.4; M.stamp(fl, T(ax + cos(a) * q, H + .1 - q * q * 1.1, sin(a) * q, 0, 0, 0, .042), .85 + R() * .2); if (i % 7 === 0) M.tube(t => [ax + cos(a) * q * t, H + (.1 - q * q * 1.1) * t, sin(a) * q * t], () => .006, { nu: 4, nv: 2, col: LEAF }); } } break;
    case 'leaf': for (let i = 0; i < n; i++) { const a = i * 2.4, q = Math.sqrt(i / n), l = s.l * (.82 + R() * .3) * sc, w = s.w * .5 * (.85 + R() * .3) * sc; const mm = s.stiff && n < 9 ? T(j(R, .1), .05 + i * .03, j(R, .15), .3 + R() * .7, (i - n / 2) * .42, j(R, .2)) : T(cos(a) * q * .1, 0, sin(a) * q * .1, .12 + q * .62, PI / 2 - a, 0);
      if (s.stem) M.tube(t => { const v = [0, t * l * .5, 0]; return v; }, t => .022 * (1 - .4 * t), { nu: 6, nv: 4, col: s.stemC ? hex(s.stemC) : tune(skin, .16, .9), surf: WET, m: mm });
      M.leaf(l, w, { bend: .4 + R() * .5, fold: .2 + R() * .2, ruf: s.ruf || 0, rufN: 6, lobe: s.lobed ? .55 : 0, col: tune(skin, j(R, .045)), col2: s.stemC ? hex(s.stemC) : tune(skin, .17, .85), vein: s.stemC ? .16 : .12, m: mm, nu: 8, nv: 14, surf: s.wet ? [.14, .7, .1] : s.fuzz ? [.9, .4, .5] : [.42, .5, .4] }); } break;
    case 'sprig': herbLeaf(M, skin, s, R); if (sc !== 1) M.transform(T(0, 0, 0, 0, 0, 0, sc)); break;
    case 'frond': for (let k = 0; k < 3; k++) { const az = -.8 + k * .8, st = t => [sin(az) * t * .8, .1 + t * .95 - .25 * t * t, .15 * t + k * .05]; M.tube(st, t => .014 * (1 - .5 * t), { nu: 6, nv: 9, col: tune(skin, .08) }); for (let i = 0; i < 9; i++) for (const q of [1, -1]) { const p = st(.12 + i * .1); M.leaf(.25, .055, { bend: .4, fold: .3, col: tune(skin, j(R, .04)), m: T(...p, .3, 0, -az * .7 + q * 1.05), nv: 6, nu: 4, surf: [.3, .5, .2] }); } M.leaf(.24, .05, { bend: .4, col: skin, m: T(...st(1), .2, 0, -az) }); } break;
    case 'head': { const cnt = n, r = s.r || .5; place(cnt, (x, l, z) => { const f = M.count; M.ball(r * .82, { nu: 20, nv: 14, col: tune(skin, .1), surf: LEAFY }); const m = s.open ? 26 : cnt > 1 ? 11 : 20; for (let i = 0; i < m; i++) { const q = i / m, a = i * 2.39996, op = s.open ? .35 + q * .8 : .05; const L = r * (s.open ? 1.75 : 1.95), W0 = r * (s.open ? .62 : .8); M.surface(12, 12, (u, v) => { const t = (u - .5) * 2, wd = Math.pow(sin(PI * Math.min(.97, .1 + v * .85)), .6) * W0, an = t * wd / r * 1.05, up = -1.25 + v * (2.5 - op * .8), rr = r * (.9 + .1 * q + op * v * v * .75) + (s.ruf ? sin(t * 9 + v * 11) * .045 * v : noise(t * 3 + i, v * 3, 1) * .05); return [sin(an) * cos(up) * rr, sin(up) * rr, cos(an) * cos(up) * rr]; }, { col: (u, v) => mix(mix(WHITE, skin, .35 + .65 * v), tune(skin, .18, .7), g(u, .5, .05) + .5 * Math.pow(Math.abs(sin((Math.abs(u - .5) * 1.2 + v) * 13)), 10)), surf: [.42, .5, .3], both: true, m: T(0, 0, 0, 0, a, 0) }); } M.transform(T(x * .95, (r * (s.open ? .72 : .95) + l * r * 1.6) * sc, z * .95, cnt > 1 ? j(R, .6) : .3, 0, cnt > 1 ? j(R, .6) : 0, sc), f); }); break; }
    case 'floret': { const c2 = s.white ? skin : skin; M.tube(t => [0, t * .55, 0], t => .15 - .03 * t, { nu: 14, nv: 8, col: flesh, surf: LEAFY }); const bud = grain('sphere', skin, [.85, .3, .8]); for (let i = 0; i < 15; i++) { const a = i * 2.39996, q = Math.sqrt(i / 15) * .42, x = cos(a) * q, z = sin(a) * q, y = .78 - q * q * 1.2; M.tube(t => [x * t, .32 + (y - .32) * t, z * t], t => .06 - .015 * t, { nu: 7, nv: 5, col: flesh }); M.ball(.155, { nu: 12, nv: 9, col: tune(skin, -.06), surf: [.9, .3, 1], lump: .25, ls: 6, seed: i, m: T(x, y, z) }); for (let k = 0; k < 26; k++) { const f = Math.acos(1 - k / 26 * 1.2), b2 = k * 2.4; M.stamp(bud, T(x + sin(f) * cos(b2) * .155, y + cos(f) * .155, z + sin(f) * sin(b2) * .155, 0, 0, 0, .06), .85 + R() * .3); } } if (s.leaves) for (let i = 0; i < 6; i++) M.leaf(.8, .22, { bend: .5, fold: .4, col: hex('#7aa850'), m: T(cos(i * 1.05) * .12, .02, sin(i * 1.05) * .12, .6, PI / 2 - i * 1.05, 0) }); if (sc !== 1) M.transform(T(0, 0, 0, 0, 0, 0, sc)); break; }
    case 'sticks': for (let i = 0; i < n; i++) { const f = M.count, L = s.len, bd = (s.bend || 0) * (.6 + R() * .8); if (s.curl) { for (const q of [1, -1]) M.surface(26, 6, (u, v) => { const a = u * 4.9, r = s.r * (1 - u * .72); return [(v - .5) * L, cos(a) * r, q * (sin(a) * r + s.r * .52)]; }, { col: (u, v, x, y, z) => mix(tune(skin, -.08), tune(skin, .07), noise(x * 3, y * 30, z * 30)), surf: [.8, .1, .7], both: true }); } else M.tube(t => [(t - .5) * L, -bd * (t - .5) ** 2 * L, bd * .5 * sin(t * 5) * .1], t => s.r * Math.pow(sin(PI * Math.min(.985, Math.max(.015, t))), .22) * (s.bumpy ? .8 + .3 * noise(t * 30, 1, i) : 1), { nu: 8, nv: s.bumpy ? 20 : 12, col: (u, v, x, y, z) => mix(skin, tune(skin, .08), noise(x * 8, y * 8, z * 8)), surf: s.gloss ? [.2, .3, .3] : [.42, .4, .3] }); const lay = Math.floor(i / 5); M.transform(T(j(R, .08), s.r + (i % 4) * s.r * 1.7, (i - n / 2) * (s.r * 1.45), j(R, .3), .4 + j(R, .35), 0), f); } break;
    case 'sheet': { const sq = s.sq, leafy = s.leafy, cnt = s.stack || sq ? 5 : leafy ? 2 : 3; for (let i = 0; i < cnt; i++) M.surface(18, 18, (u, v) => { const x = (u - .5) * (leafy ? 1.25 : .95), y = (v - .5) * (leafy ? .8 : .9); return [x, y, .03 * sin(x * 5 + i) + .02 * sin(y * 6 + i * 2) + .06 * x * x]; }, { col: (u, v) => leafy ? mix(skin, tune(skin, .12), Math.max(g(v, .5, .03), .55 * Math.pow(.5 + .5 * sin(u * 130), 4))) : s.fold ? mix(skin, tune(skin, -.05), noise(u * 14, v * 14, i)) : mix(skin, tune(skin, .07), noise(u * 40, v * 40, i)), surf: sq ? [.3, .25, 1.2] : leafy ? [.35, .6, .2] : [.8, .3, .3], both: true, m: sq || leafy ? T(-.06 + i * .05, .48 + i * .012, -.12 + i * .05, -.32, .14 * (i - 2), .06 * i) : T(0, .05 + i * .075, .02 * i, -PI / 2, 0, i * .13) }); if (s.fold) M.tube(t => [(t - .5) * .9, .34, 0], () => .12, { nu: 14, nv: 8, col: (u, v) => mix(skin, tune(skin, -.05), Math.pow(.5 + .5 * sin(u * 40), 2)), surf: MATTE }); break; }
    case 'choy': for (let i = 0; i < 9; i++) { const a = i * 2.4, q = Math.sqrt(i / 9), mm = T(cos(a) * .1 * q, 0, sin(a) * .1 * q, .08 + q * .35, PI / 2 - a, 0, sc); M.leaf(.62, .13, { bend: -.35, fold: -.8, col: WHITE, col2: hex('#e4ecd0'), m: mm, surf: WET }); M.leaf(.55, .24, { bend: .6, fold: .3, ruf: .4, col: skin, m: mm.clone().multiply(T(0, .5, .06)) }); } break;
    case 'mush': { const cap = s.cap; place(n > 8 ? 1 : n, (x, l, z, i) => { const f = M.count;
      if (cap === 'enoki') { for (let k = 0; k < 34; k++) { const a = k * 2.4, q = Math.sqrt(k / 34) * .16, H = .75 + R() * .3; M.tube(t => [cos(a) * q * (1 + t * .8), t * H, sin(a) * q * (1 + t * .8)], () => .014, { nu: 6, nv: 6, col: skin, surf: WET }); M.ball(.038, { nu: 9, nv: 6, sy: .75, col: tune(skin, -.04), surf: WET, m: T(cos(a) * q * 1.8, H, sin(a) * q * 1.8) }); } }
      else if (cap === 'fan') { for (let k = 0; k < 2; k++) M.surface(20, 12, (u, v) => { const a = (u - .5) * 2.7, r = .06 + v * .4 * (1 - .12 * Math.abs(sin(a * 3))); return [sin(a) * r, .15 + cos(a) * r * .55 + v * .18, .1 + v * v * .22 - k * .02]; }, { col: (u, v) => k ? mix(CREAM, tune(skin, -.1), Math.pow(.5 + .5 * sin(u * 90), 2)) : mix(tune(skin, .08), skin, v), surf: [.5, .4, .2], both: true }); M.tube(t => [0, t * .22, .06 * t], t => .06 - .015 * t, { nu: 9, nv: 5, col: flesh }); }
      else if (cap === 'funnel') { M.lathe([[.3, .5], [.32, .54], [.2, .42], [.09, .28], [.06, .05], [0, 0]], { nu: 34, sub: 2, lobes: 5, dep: .14, col: (u, v) => mix(skin, tune(skin, .08), .5 + .5 * sin(u * 100)), surf: LEAFY }); M.lathe([[.3, .5], [.18, .42], [.05, .32], [0, .3]], { nu: 34, sub: 2, lobes: 5, dep: .14, col: tune(skin, -.05), flip: true }); }
      else if (cap === 'morel') { M.tube(t => [0, t * .4, 0], () => .085, { nu: 12, nv: 6, col: flesh, surf: MATTE }); M.surface(36, 30, (u, v) => { const a = u * TAU, q = Math.pow(sin(PI * v), .6) * (.75 + .3 * v), h = Math.max(Math.abs(noise(a * 2.6, v * 9, 2) - .5) * 2, 0); const r = .22 * q * (.72 + .5 * h); return [cos(a) * r, .95 - v * .62, sin(a) * r]; }, { wrap: true, col: (u, v, X, Y, Z) => mix(tune(skin, -.16), tune(skin, .08), Math.hypot(X, Z) * 4 - .1), surf: [.8, .2, .7] }); }
      else { const fat = cap === 'fat', r = fat ? .27 : .27; M.lathe(fat ? [[0, .42], [.09, .4], [.13, .2], [.12, .04], [0, 0]] : [[0, .3], [.075, .3], [.08, .1], [.09, .02], [0, 0]], { nu: 18, sub: 3, col: flesh, surf: [.6, .4, .2] }); M.lathe([[0, .56], [.12, .545], [.22, .47], [r, .36], [r, .3], [r * .9, .275]], { nu: 32, sub: 3, col: (u, v, X, Y, Z) => cap === 'shii' && Math.abs(noise(X * 9, 1, Z * 9) - .5) < .05 ? tune(skin, .25, .5) : mix(skin, tune(skin, -.07), noise(X * 6, Y * 6, Z * 6)), surf: [.5, .25, .2] }); M.surface(60, 3, (u, v) => { const a = u * TAU, q = r * .92 * (1 - v * .72); return [cos(a) * q, .28 + v * .05, sin(a) * q]; }, { wrap: true, flip: true, col: (u) => mix(cap === 'round' ? hex('#7c5a48') : CREAM, CREAM, Math.pow(.5 + .5 * sin(u * 240), 1)), surf: MATTE, both: true }); }
      const big = cap === 'enoki' ? 1.1 : cap === 'fan' ? 1.15 : 1.12; M.transform(T(x * .92, l * .3 * sc, z * .9, cap === 'enoki' ? 0 : l ? -.9 : (i % 3 === 2 ? -1.15 : .1), cap === 'fan' ? x * 1.2 : R() * (cap === 'enoki' ? 0 : 6), l ? j(R, .5) : 0, big * sc), f); }); break; }
    case 'garlic': { const f = M.count; M.surface(54, 26, (u, v) => { const a = u * TAU, q = sin(PI * v), lob = 1 - .13 * Math.pow(Math.abs(cos(a * 4.5)), 3) * q; const y = .38 * cos(PI * v) + (v < .5 ? .3 * g(q, 0, .2) : 0); return [cos(a) * q * .46 * lob, y, sin(a) * q * .46 * lob]; }, { wrap: true, col: (u, v) => mix(skin, tune(skin, -.07, 1.4), Math.pow(.5 + .5 * sin(u * 110 + v * 3), 4) * .8), surf: [.5, .45, .15] }); M.transform(T(-.1, .37 * sc, -.08, .1, 0, .15, sc), f); const cl = new Mesh(); cl.surface(14, 12, (u, v) => { const a = u * TAU, q = Math.pow(sin(PI * v), .8); return [cos(a) * q * .13 * (sin(a) < 0 ? 1 : .8), .24 * cos(PI * v) + .02, sin(a) * q * (sin(a) < 0 ? .06 : .15)]; }, { wrap: true, col: (u, v) => mix(flesh, tune(skin, -.05), v < .2 ? .7 : .2), surf: [.4, .4, .1] }); M.stamp(cl, T(.52, .13, .22, 1.35, .7, 0, sc)); M.stamp(cl, T(.3, .13, .44, 1.35, -.6, 0, sc)); break; }
    case 'leek': for (let i = 0; i < 3; i++) { const mm = T((i - 1) * .22, .14 + (i === 1 ? .12 : 0), (i - 1) * .1, .25, .35 + (i - 1) * .13, PI / 2 - .1, sc); M.tube(t => [0, .6 - t * 1.0, 0], t => .1 + .02 * t, { nu: 14, nv: 10, col: (u, v) => mix(mix(hex('#9cc068'), WHITE, v * 1.7), tune(WHITE, -.08), Math.pow(.5 + .5 * sin(u * 60), 6) * .3), surf: WET, m: mm }); for (let k = 0; k < 5; k++) M.leaf(.62, .1, { bend: .3 + R() * .5, fold: .5, col: tune(hex('#4c7c48'), j(R, .05)), m: mm.clone().multiply(T(0, .54, 0, .1 + k * .06, k * 2.4, 0)) }); for (let k = 0; k < 8; k++) M.tube(t => [cos(k) * .06 * (1 + t), -.4 - t * .1, sin(k) * .06 * (1 + t)], () => .007, { nu: 4, nv: 3, col: CREAM, m: mm }); } break;
    case 'knob': { const k = s.small ? .8 : 1, cnt = s.small ? 2 : 1; for (let q = 0; q < cnt; q++) { const f = M.count; const parts = [[0, 0, .2, 2.2, 0], [.32, .1, .15, 1.5, .8], [-.3, .13, .14, 1.4, -.9], [.1, -.05, .13, 1.6, -.4], [-.08, .2, .12, 1.4, 1.5]]; for (const [x, y, r, l, a] of parts) M.surface(16, 16, (u, v) => { const t = u * TAU, p = v * PI, e = Math.pow(sin(p), .7) * (1 + .06 * sin(v * 30) + .12 * (noise(cos(t) * 2 + x, v * 4, sin(t) * 2) - .5)); return [cos(p) * r * l, sin(t) * e * r, cos(t) * e * r * .85]; }, { wrap: true, col: (u, v, X, Y, Z) => mix(tune(skin, .05), tune(skin, -.1), Math.pow(.5 + .5 * sin(v * 34), 4) * .7 + .3 * noise(X * 9, Y * 9, Z * 9)), surf: [.72, .2, .5], m: T(x, y, 0, 0, 0, a) }); M.ball(.115, { nu: 14, nv: 8, sx: .3, col: flesh, surf: WET, m: T(.44, 0, .02) }); M.transform(T(q * .15, (.2 + q * .22) * k, q * .3 - .1, .25, .35 + q * 1.4, 0, k * 1.15 * sc), f); } break; }
    case 'bowl': vessel(F, 'smallbowl', skin, R); swirl(F, skin, R, { lumpy: s.lumpy || 0 }); break;
    case 'block': { const wd = s.w || .9, h = s.h || .45, d = s.d || .6; if (s.choc) { for (let q = 0; q < 2; q++) for (let x = 0; x < 5; x++) for (let z = 0; z < 3; z++) if (!(q && x > 2)) M.box(.2, .13, .2, { round: .22, col: (u, v, X, Y) => mix(skin, tune(skin, .07), Y > .04 ? .8 : .1), surf: [.2, .2, .05], m: T((x - 2) * .195 + q * .24, .07 + q * .13, (z - 1) * .195 + q * .06, 0, q * .3, 0) }); M.transform(T(0, 0, 0, .1, .4, 0, 1.1)); break; }
      const f = M.count; M.box(wd, h, d, { round: s.lump ? .4 : .16, nu: 40, nv: 22, lump: (s.lump || 0) * .16 + (s.pore ? .02 : 0), ls: 3, col: (u, v, x, y, z) => { let c = mix(tune(skin, -.04), tune(skin, .03), fbm(x * 5, y * 5, z * 5)); if (s.pore && noise(x * 19, y * 19, z * 19) > .74) c = tune(skin, -.09); if (s.nubs) c = noise(x * 13, y * 13, z * 13) > .52 ? tune(flesh, -.04) : mix(skin, WHITE, .5); return c; }, surf: [b.kinds.includes('F') ? .3 : .55, .45, s.nubs ? 1 : .35] }); M.transform(T(-.06, h / 2, -.05, 0, .45, 0), f); if (!s.lump) { const k = Math.min(h, .3); for (let i = 0; i < 2; i++) M.box(k, k * .85, k, { round: .2, nu: 16, nv: 10, col: tune(skin, i * .02), surf: [.5, .45, .35], m: T(.4 - i * .32, k * .43, .42 + i * .06, 0, .3 + i, 0) }); } break; }
    case 'wedge': { const A = 1.0, h = .42, r = 1.05, rind = s.wax ? hex('#c03020') : s.rind ? hex('#fbfaf2') : tune(skin, -.12), f = M.count; const inside = (x, y, z) => { let c = mix(flesh, tune(flesh, .04), fbm(x * 5, y * 5, z * 5)); if (s.blue && Math.abs(fbm(x * 4 + 2, y * 5, z * 4) - .5) < .035) c = hex('#3c6478'); if (s.hard && noise(x * 24, y * 24, z * 24) > .78) c = tune(flesh, .1); return c; };
      for (const q of [0, 1]) { const a = q ? A : 0; M.surface(26, 14, (u, v) => [cos(a) * u * r, h * (1 - v), sin(a) * u * r], { flip: !!q, col: (u, v, x, y, z) => u > .955 || (s.rind && (v < .07 || v > .93)) ? rind : inside(x, y, z), surf: [.42, .5, s.hard ? .9 : .3] }); } M.surface(16, 22, (u, v) => { const a = u * A; return [cos(a) * v * r, h, sin(a) * v * r]; }, { col: (u, v, x, y, z) => s.rind || s.wax ? rind : inside(x, y, z), surf: [s.wax ? .25 : .6, .4, .4] }); M.surface(20, 8, (u, v) => { const a = u * A; return [cos(a) * r, h * (1 - v), sin(a) * r]; }, { col: rind, surf: [s.wax ? .25 : .7, .3, .5] }); M.transform(T(0, 0, 0, 0, .7, 0), f); break; }
    case 'log': { const f = M.count; M.surface(30, 20, (u, v) => { const a = u * TAU, r = .23 * Math.pow(sin(PI * Math.min(.995, Math.max(.005, v))), .14) * (1 + .03 * noise(a * 2, v * 6, 1)); return [(v - .5) * .95, cos(a) * r, sin(a) * r]; }, { wrap: true, col: (u, v, x, y, z) => mix(skin, tune(skin, -.05), noise(x * 12, y * 12, z * 12)), surf: [.75, .5, .4] }); M.transform(T(-.1, .23, -.12, 0, .3, 0), f); for (let i = 0; i < 2; i++) M.lathe([[0, .08], [.2, .08], [.225, .05], [.22, 0], [0, 0]], { nu: 28, sub: 2, col: tune(skin, .02), surf: [.6, .6, .3], m: T(.32 - i * .3, i * .02, .38 + i * .05, i * -.2, 0, i * .1) }); break; }
    case 'drum': { const cnt = s.big ? 1 : 2; for (let i = 0; i < cnt; i++) { const f = M.count; M.surface(26, 26, (u, v) => { const a = u * TAU, r = v < .1 ? .06 * Math.sqrt(v * 10) : .055 + .23 * Math.pow(sin(PI * Math.min(1, (v - .1) / .92)), .85) * (.35 + .75 * v); return [(v - .5) * 1.05, cos(a) * r, sin(a) * r * .9]; }, { wrap: true, col: (u, v, x, y, z) => v < .16 ? CREAM : mix(mix(skin, flesh, .4 * noise(x * 4, y * 4, z * 4)), s.fat ? CREAM : skin, .3 * noise(x * 9, y * 9, z * 9)), surf: [.32, .45, .5] }); M.ball(.075, { nu: 10, nv: 8, col: CREAM, m: T(-.53, .03, .03) }); M.ball(.07, { nu: 10, nv: 8, col: CREAM, m: T(-.54, -.03, -.03) }); M.transform(T(i * .1, .24 + i * .16, i * .34 - .15, .1, .3 - i * .5, .12, (s.big ? 1.25 : 1) * sc), f); } break; }
    case 'chop': case 'steak': { const sec = sectionColor(b, skin, flesh), cnt = s.kind === 'chop' ? n : 1; for (let i = 0; i < cnt; i++) { const f = M.count, R0 = a => (cnt > 1 ? .3 : .52) * (1 + .22 * cos(a - .6) + .1 * cos(a * 2 + 1) + .05 * sin(a * 3)), th = cnt > 1 ? .13 : .18; M.surface(52, 14, (u, v) => { const a = u * TAU; return [cos(a) * R0(a) * v, th, sin(a) * R0(a) * v * .78]; }, { wrap: true, col: (u, v) => v > .88 && cos(u * TAU + .8) > -.3 && !s.lean ? CREAM : sec(Math.min(.9, v), u * TAU), surf: [.25, .45, .35] }); M.surface(52, 5, (u, v) => { const a = u * TAU, q = 1 + .05 * sin(v * PI); return [cos(a) * R0(a) * q, th * (1 - v), sin(a) * R0(a) * q * .78]; }, { wrap: true, col: (u, v) => cos(u * TAU + .8) > -.3 && !s.lean ? CREAM : flesh, surf: [.3, .4, .4] }); if (cnt > 1) M.tube(t => [-.26 - t * .5, th * .55, -.1 + .12 * t], () => .036, { nu: 9, nv: 6, col: hex('#f2e8d4') }); if (cnt > 1) M.transform(T(.1 - i * .03, .02 + i * .13, i * .16 - .15, .12, i * .4 - .2, 0, 1.1), f); else M.transform(T(0, .02, 0, .22, .3, 0, 1.12), f); } if (cnt === 1) M.leaf(.3, .02, { col: hex('#4a6e4c'), m: T(.1, .24, .1, 1.3, .6, 0) }); break; }
    case 'rashers': for (let i = 0; i < n; i++) M.surface(8, 34, (u, v) => [(v - .5) * 1.2, .05 + i * .075 + .045 * sin(v * 17 + i), (u - .5) * .26 + (i - 2) * .06], { col: (u) => (u > .2 && u < .4) || (u > .6 && u < .75) ? hex('#f0d4bc') : u > .92 ? hex('#7c3420') : skin, surf: [.28, .4, .3], both: true, m: T(0, 0, 0, 0, .2 + j(R, .16), 0) }); break;
    case 'saus': for (let i = 0; i < n; i++) M.tube(t => [(t - .5) * .95, -.35 * (t - .5) ** 2, .12 * sin(t * 3)], t => .115 * Math.pow(sin(PI * Math.min(.992, Math.max(.008, t))), .22), { nu: 16, nv: 22, col: (u, v, x, y, z) => mix(skin, tune(skin, .11), noise(x * 14, y * 14, z * 14) > .62 ? .9 : .15), surf: [.22, .3, .3], m: T(0, .13 + (i === 3 ? .2 : 0), i === 3 ? .02 : (i - 1) * .25, 0, .25 + j(R, .1), 0) }); break;
    case 'ribbon': for (let i = 0; i < n; i++) M.surface(6, 40, (u, v) => { const x = (v - .5) * 1.25; return [x, .3 + .2 * sin(v * 9 + i * 1.7) + i * .06, (u - .5) * s.w + .12 * sin(v * 5 + i) + (i - 1.5) * .1 + .03 * sin(v * 40) * (u - .5) * 2]; }, { col: (u, v) => mix(skin, tune(skin, .09), noise(u * 6, v * 30, i)), surf: [.25, .6, .3], both: true }); break;
    case 'fish': for (let i = 0; i < n; i++) { const back = hex(s.back), f = M.count, L = 1.3, H = s.deep ? .34 : s.slim ? .15 : .22, k = n > 1 ? .8 : 1; const hh = v => H * Math.pow(sin(PI * Math.pow(Math.min(1, v * .97), .72)), .8) * (1 - .45 * v) + .025; M.surface(22, 30, (u, v) => { const a = u * TAU, e = v < .01 || v > .99 ? 0 : 1; return [(v - .5) * L * .84 - .06, sin(a) * hh(v) * e, cos(a) * hh(v) * .42 * e]; }, { wrap: true, flip: true, col: (u, v) => { const y = sin(u * TAU); let c = mix(skin, back, Math.max(0, Math.min(1, y * 2 + .1))); if (y > .1 && Math.sin(v * 60 + y * 4) > .5 && !s.deep) c = mix(c, tune(back, -.1), .5); if (v < .2 && v > .17) c = tune(c, -.12); return mix(c, WHITE, .12 * noise(v * 90, y * 20, 1)); }, surf: [.16, .25, .35] }); for (const q of [1, -1]) M.surface(8, 6, (u, v) => { const a = (u - .5) * 1.5 + (q > 0 ? .75 : -.75); return [L * .33 + v * .3, sin(a) * v * .32 * (s.deep ? 1.2 : 1) + q * .01, .008]; }, { col: tune(back, .06), surf: [.35, .5, .3], both: true }); M.leaf(.24, .13, { bend: .1, col: back, m: T(-.1, hh(.4) * .85, 0, 0, PI / 2, .7) }); M.leaf(.17, .07, { bend: .2, col: tune(skin, -.1), m: T(-.22, -.02, hh(.3) * .4, .5, 0, -1.9) }); for (const q of [1, -1]) { M.ball(.036, { nu: 10, nv: 8, sz: .5, col: hex('#f0e8b8'), surf: WET, m: T(-.5, .045, q * hh(.1) * .37) }); M.ball(.02, { nu: 8, nv: 6, col: CHAR, surf: WET, m: T(-.503, .045, q * hh(.1) * .4 + q * .008) }); } M.transform(T(0, (n > 1 ? .12 + i * .1 : H * .95) * sc, n > 1 ? (i - 1) * .2 : 0, n > 1 ? -1.1 : -.3, .22, n > 1 ? 0 : .06, sc * k), f); } break;
    case 'shrimp': place(n, (x, l, z, i) => { const f = M.count; const pa = t => { const a = 2.7 - t * 4.1; return [cos(a) * .24 * (1 - .15 * t), sin(a) * .24, 0]; }; M.tube(pa, t => (.105 - .065 * t) * Math.min(1, t * 9 + .35) * (.93 + .1 * Math.abs(sin(t * PI * 7))), { nu: 14, nv: 42, col: (u, v) => mix(mix(skin, flesh, .45), skin, Math.abs(sin(v * PI * 7)) < .3 ? 1 : .15), surf: [.2, .6, .1] }); const e = pa(1); for (let q = -1; q <= 1; q++) M.leaf(.15, .05, { bend: .2, col: skin, m: T(e[0], e[1], 0, q * .5, 0, 2.2) }); for (let q = 0; q < 6; q++) { const p = pa(.15 + q * .08); M.tube(t => [p[0] * (1 - t * .45), p[1] * (1 - t * .45), j(R, .02)], () => .007, { nu: 4, nv: 3, col: skin }); } for (const q of [1, -1]) { M.tube(t => [-.2 - t * .4, .16 + .3 * t - .3 * t * t, q * .12 * t], () => .006, { nu: 4, nv: 8, col: skin }); M.ball(.018, { nu: 6, nv: 5, col: CHAR, m: T(-.25, .15, q * .06) }); } M.transform(T(x * .9, .12 + l * .2, z, -1.05, x * 2, 0, sc * 1.1), f); }); break;
    case 'crab': { M.surface(40, 14, (u, v) => { const a = u * TAU, r = v; return [cos(a) * .48 * r * (1 + .03 * Math.abs(sin(a * 9)) * v), .3 + .15 * (1 - v * v) + .012 * noise(cos(a) * v * 9, sin(a) * v * 9, 2), sin(a) * .33 * r]; }, { wrap: true, col: (u, v, x, y, z) => mix(skin, tune(skin, .12), noise(x * 9, y * 9, z * 9)), surf: [.35, .2, .6] }); M.surface(40, 6, (u, v) => { const a = u * TAU, r = 1 - v * v; return [cos(a) * .48 * r, .3 - .12 * v, sin(a) * .33 * r]; }, { wrap: true, col: flesh, surf: SALTY }); for (const q of [1, -1]) { for (let i = 0; i < 4; i++) M.tube(t => [q * (.4 + .42 * sin(t * 2)), .28 + .13 * sin(t * PI) - .25 * t, -.22 + i * .13 + t * (i - 1.5) * .13], t => .042 * (1 - .75 * t), { nu: 8, nv: 10, col: skin, surf: [.35, .2, .4] }); M.tube(t => [q * (.36 + .3 * sin(t * 2.2)), .28 + .08 * sin(t * 3), .22 + .32 * t], t => .05 + .05 * t, { nu: 10, nv: 10, col: skin, surf: [.35, .2, .4] }); for (const p of [0, 1]) M.leaf(.24, .07, { bend: p ? .6 : -.6, fold: .3, col: tune(skin, -.05), m: T(q * .6, .33, .5, 1.3, q * -.7 + p * .5 * q, 0) }); M.tube(t => [q * .1, .38 + t * .08, .27], () => .012, { nu: 6, nv: 3, col: skin }); M.ball(.026, { nu: 8, nv: 6, col: CHAR, surf: WET, m: T(q * .1, .47, .28) }); } break; }
    case 'squid': { const f = M.count; M.surface(26, 20, (u, v) => { const a = u * TAU, r = .19 * Math.pow(sin(PI * Math.min(.96, .02 + v * .56)), .7); return [(v - .5) * .8 - .2, cos(a) * r, sin(a) * r * .8]; }, { wrap: true, col: (u, v, x, y, z) => noise(x * 26, y * 26, z * 26) > .68 ? hex('#a86c78') : skin, surf: [.16, .6, .1] }); for (const q of [1, -1]) M.leaf(.36, .1, { bend: .2, col: skin, m: T(-.5, 0, 0, q * .3, 0, q * .8 - 1.57 + (q > 0 ? 0 : 0)) }); for (let i = 0; i < 9; i++) { const a = i * TAU / 9; M.tube(t => [.2 + t * .5, cos(a) * .1 * (1 - t * .4) + .07 * sin(t * 6 + i), sin(a) * .1 + .12 * sin(t * 4 + i) * t], t => .034 * (1 - .75 * t), { nu: 7, nv: 14, col: mix(skin, hex('#b87c88'), .35), surf: [.16, .6, .2] }); } M.ball(.05, { nu: 10, nv: 8, col: CHAR, surf: WET, m: T(.17, .02, .14) }); M.transform(T(.05, .2, 0, .1, .35, .06, sc), f); break; }
    case 'shell': place(n, (x, l, z, i) => { const f = M.count; for (const q of [0, 1]) M.surface(26, 12, (u, v) => { const a = (u - .5) * (s.mus ? 2.1 : 3.0), r = v * (s.mus ? .52 : .32) * (s.fan ? 1 + .05 * cos(a * 17) : 1) * (s.mus ? 1 - .3 * Math.abs(a) : 1), h = .16 * sin(PI * Math.min(.98, v * .9 + .05)) * cos(a * .6) + (s.fan ? .012 * cos(a * 17) * v : 0); return [sin(a) * r, h, cos(a) * r - .14]; }, { col: (u, v, X, Y, Z, side) => side < 0 ? mix(WHITE, hex('#b8c4d8'), .4) : s.fan ? mix(skin, WHITE, .5 + .5 * cos((u - .5) * 51)) : mix(skin, tune(skin, .13), Math.pow(.5 + .5 * sin(v * 42), 2)), surf: [.3, .2, .3], both: true, m: q ? T(0, .03, -.1, -.75, 0, 0) : T(0, 0, 0, 0, 0, PI) }); M.ball(.13, { nu: 14, nv: 9, sy: .5, col: flesh, surf: WET, lump: .15, m: T(0, .0, .03) }); M.transform(T(x, .14 + l * .2, z, .3, x * 1.4 + j(R, .3), 0, sc * 1.05), f); }); break;
    case 'clove': { const c = new Mesh(); c.tube(t => [0, t, 0], t => .08 + .06 * t, { nu: 8, nv: 6, col: skin, surf: MATTE }); c.ball(.15, { nu: 9, nv: 7, col: tune(skin, .07), surf: MATTE, m: T(0, 1.06, 0) }); for (let i = 0; i < 4; i++) c.leaf(.26, .08, { bend: .2, nv: 3, nu: 2, col: skin, m: T(0, .95, 0, .75, i * 1.57, 0) }); cushion(M, c, Math.round(34 * amount), .3, .5, .2, R, { ax: 1.5, flatLie: 0 }); break; }
    case 'star8': { const c = new Mesh(); for (let i = 0; i < 8; i++) { c.leaf(.46, .1, { bend: .15, fold: .9, col: skin, m: T(0, .05, 0, 1.45, i * TAU / 8, 0), nv: 6, nu: 6, surf: [.6, .1, .4] }); c.ball(.055, { nu: 8, nv: 6, sy: .7, col: tune(hex('#8c5428'), .03), surf: [.12, .2, 0], m: T(sin(i * TAU / 8) * .27, .085, cos(i * TAU / 8) * .27) }); } place(5, (x, l, z) => M.stamp(c, T(x * .95, .02 + l * .14, z, l ? .3 : j(R, .15), R() * 6, 0, .72))); M.stamp(c, T(0, .3, .02, .9, .3, 0, .75)); break; }
    case 'threads': for (let i = 0; i < 230 * amount; i++) { const [x, y, z] = [j(R, .4), 0, j(R, .32)], h = .28 * Math.max(0, 1 - Math.hypot(x / .42, z / .34)), a = R() * TAU, L = .13 + R() * .1; M.tube(t => [x + cos(a) * L * (t - .5), .02 + h * R() ** .3 + .03 * sin(t * 3), z + sin(a) * L * (t - .5)], t => .006 + .006 * t * t, { nu: 4, nv: 4, col: tune(skin, j(R, .06)), surf: [.5, .4, .2] }); } break;
    case 'coco': { const f = M.count; for (const q of [0, 1]) { const sec = q; } M.surface(44, 18, (u, v) => { const a = u * TAU, p = v * PI / 2; return [cos(a) * cos(p) * .5, -sin(p) * .46, sin(a) * cos(p) * .5]; }, { wrap: true, col: (u, v, x, y, z) => mix(tune(skin, -.05), tune(skin, .09), noise(x * 5, y * 40, z * 5)), surf: [.95, 0, 1.4] }); M.surface(44, 4, (u, v) => { const a = u * TAU, r = .5 - v * .09; return [cos(a) * r, .002, sin(a) * r]; }, { wrap: true, flip: true, col: (u, v) => v < .26 ? tune(skin, -.1) : WHITE, surf: SALTY }); M.surface(44, 12, (u, v) => { const a = u * TAU, p = v * PI / 2; return [cos(a) * cos(p) * .41, -sin(p) * .38, sin(a) * cos(p) * .41]; }, { wrap: true, flip: true, col: WHITE, surf: [.35, .5, .1] }); M.transform(T(-.22, .43, 0, .85, -.25, 0, .92 * sc), f); const f2 = M.count; M.ball(.44, { nu: 30, nv: 22, col: (u, v, x, y, z) => { for (const [ex, ey] of [[-.1, .12], [.1, .12], [0, -.03]]) if (Math.hypot(x - ex, y - ey) < .05 && z > 0) return tune(skin, -.17); return mix(tune(skin, -.05), tune(skin, .09), noise(x * 40, y * 6, z * 40)); }, surf: [.95, 0, 1.4] }); M.transform(T(.4, .42, -.24, .2, .4, .2, .95 * sc), f2); for (let i = 0; i < 3; i++) M.surface(8, 8, (u, v) => { const a = (u - .5) * .6, p = (v - .5) * .6; return [sin(a) * .4, .05 + (1 - cos(a)) * .3 + (1 - cos(p)) * .3, sin(p) * .4]; }, { col: (u, v, x, y, z, sd) => sd < 0 ? tune(skin, -.05) : WHITE, both: true, m: T(.18 + i * .2, .01, .42 - i * .06, 0, i, .1) }); break; }
    case 'powder': powderHeap(M, skin, R, { r: .54 * Math.sqrt(amount), h: .46 * Math.sqrt(amount), grainy: s.grain || s.flake, cry: s.cry }); break;
    case 'bottle': case 'jar': case 'milk': case 'glass': case 'wine': case 'teacup': case 'pot': case 'honey': vessel(F, s.kind, skin, R); break;
    case 'loaf': { const f = M.count; M.surface(40, 30, (u, v) => { const a = u * TAU, e = Math.pow(sin(PI * Math.min(.995, Math.max(.005, v))), .42), y = sin(a); const sl = y > .3 ? .035 * Math.pow(Math.abs(sin(v * 13 + .6)), 6) : 0; return [(v - .5) * 1.2, (y > 0 ? y * .36 : y * .16) * e * (1 + sl) + .16, cos(a) * .34 * e]; }, { wrap: true, flip: true, col: (u, v, x, y, z) => { const top = sin(u * TAU), cr = Math.pow(Math.abs(sin(v * 13 + .6)), 10); return mix(mix(skin, tune(skin, -.13), Math.max(0, top) * .6 * noise(x * 4, y * 4, z * 4) + .1), hex('#f2dcae'), top > .3 ? cr * .8 : 0); }, surf: [.7, .2, .7] }); M.transform(T(-.06, 0, -.1, 0, .35, 0, .95), f); const sec = sectionColor(b, skin, flesh); for (let i = 0; i < 2; i++) M.stamp(slab(sec, skin, .3, .26, .08), T(.38 + i * .1, .04 + i * .06, .38 - i * .05, i * .16, .3, 0)); break; }
    case 'disc': for (let i = 0; i < (s.thin ? 4 : 4); i++) M.surface(48, 12, (u, v) => { const a = u * TAU, r = .56 * (1 + .03 * sin(a * 3 + i)) * v; return [cos(a) * r, (s.thin ? .025 : .055) + i * (s.thin ? .025 : .06) + (s.thin ? .01 : .05) * fbm(cos(a) * v * 3 + i * 7, i, sin(a) * v * 3) - (v > .98 ? .03 : 0), sin(a) * r]; }, { wrap: true, col: (u, v, x, y, z) => { const q = fbm(x * 6 + i * 3, i, z * 6); return s.thin ? mix(skin, tune(skin, -.05), q) : mix(skin, q > .62 ? hex('#7c4420') : tune(skin, .05), q > .62 ? .75 : .5); }, surf: s.thin ? [.25, .8, .2] : [.8, .3, .5], both: true, m: T(i * .02, 0, i * .012, 0, i, 0) }); M.transform(T(0, .02, 0, .25, 0, 0)); break;
    case 'nest': { const t0 = (s.t || .03) * sc, cnt = Math.round(34 * .03 / t0); for (let i = 0; i < cnt; i++) { const r = .13 + .32 * R(), y = .05 + .26 * R() * (1 - r * .9), ph = R() * TAU, tilt = j(R, .35), len = 4.4 + R() * 2.4; M.tube(t => { const a = ph + t * len, rr = r + .04 * sin(a * 3 + i); return [cos(a) * rr, y + tilt * rr * sin(a) * .5 + .05, sin(a) * rr]; }, () => t0, { nu: 6, nv: 38, col: tune(skin, j(R, .025)), surf: [.3, .5, .1] }); } break; }
    case 'egg': place(3, (x, l, z, i) => { const f = M.count; M.surface(28, 22, (u, v) => { const a = u * TAU, p = v * PI, r = sin(p) * .25 * (1 + .12 * cos(p) * -1); return [cos(a) * r, cos(p) * .33, sin(a) * r]; }, { wrap: true, col: (u, v, X, Y, Z) => mix(skin, tune(skin, noise(X * 30, Y * 30, Z * 30) > .72 ? -.09 : .03), .8), surf: [.55, .4, .15] }); M.transform(T(x * .85, .25 * sc, z * .9, 1.25, i * 2, 0, sc), f); }); break;
    case 'wood': for (let i = 0; i < 5; i++) M.box(.95, .15, .19, { round: .3, nu: 22, nv: 10, lump: .08, ls: 3, seed: i, col: (u, v, x, y, z) => mix(Math.abs(y) > .055 ? skin : flesh, tune(skin, -.12), noise(x * 3, y * 40 + i, z * 40)), surf: [.9, 0, 1], m: T(0, .08 + (i >> 1) * .16, i > 3 ? 0 : (i % 2 - .5) * .5, 0, (i >> 1) % 2 ? 1.5 : .05, 0) }); break;
    case 'coal': for (let i = 0; i < 13; i++) { const a = i * 2.4, q = Math.sqrt(i / 13); M.box(.3, .24, .26, { round: .5, nu: 14, nv: 10, lump: .35, ls: 4, seed: i * 3, col: (u, v, x, y, z) => { const h = fbm(x * 9 + i, y * 9, z * 9); return h > .56 ? mix(hex('#e8541c'), hex('#ffb040'), (h - .56) * 6) : skin; }, surf: [.8, .5, 1], m: T(cos(a) * q * .5, .12 + .22 * (1 - q), sin(a) * q * .4, R() * 3, R() * 3, 0) }); } break;
    case 'hay': for (let i = 0; i < 240; i++) { const a = R() * TAU, L = .4 + R() * .5, x = j(R, .3), z = j(R, .24), y = .05 + R() * .36 * (1 - Math.hypot(x, z)); M.tube(t => [x + cos(a) * L * (t - .5), y + .05 * sin(t * 4 + i), z + sin(a) * L * (t - .5) * .7], () => .009, { nu: 4, nv: 4, col: tune(skin, j(R, .09)), surf: MATTE }); } break;
    case 'pile': { const el = s.el, gr = grain(el, skin, s.gloss ? [.16, .3, .06] : s.trans ? [.2, .9, .05] : [.5, .3, .4], { crown: s.crown, cap2: s.cap2, wrinkle: s.wrinkle, flat: s.flat }); const sz = s.s * sc, cnt = Math.max(5, Math.min(260, Math.round((s.n || 40) * amount * (b.group === 'P' ? 1.15 : 1.25)))); const spread = Math.min(.58, Math.max(.2, sz * .62 * Math.sqrt(cnt) * .72)); cushion(M, gr, cnt, sz, spread, spread * .62, R, { ax: 1.2 }); break; }
    default: M.ball(.4, { col: skin, m: T(0, .4, 0) });
  }
}
// a flat slab with a face pattern, standing or lying
export function slab(sec, skin, rx, ry, th) {
  const S = new Mesh();
  for (const q of [1, -1]) S.surface(34, 9, (u, v) => { const a = u * TAU * q; return [cos(a) * rx * v, q * th / 2, sin(a) * ry * v]; }, { wrap: true, col: (u, v) => sec(v, (u * TAU * q + TAU) % TAU), surf: [.24, .5, .25] });
  S.surface(34, 3, (u, v) => { const a = u * TAU, k = 1 + .02 * sin(v * PI); return [cos(a) * rx * k, th / 2 - v * th, sin(a) * ry * k]; }, { wrap: true, col: skin, surf: [.35, .3, .2] });
  return S;
}

// ---------- cut pieces ----------
export function pieceTemplates(b, skin, flesh, kind) {
  if (b.name === 'Egg' && kind !== 'slice' && !b._w) { const e = { ...b, _w: 1 }; return [...pieceTemplates(e, WHITE, WHITE, kind), ...pieceTemplates(e, mix(flesh, WHITE, .2), flesh, kind)]; }
  const sec = sectionColor(b, skin, flesh), S = [];
  const c = () => (u, v, x, y, z) => mix(tune(flesh, -.035), tune(flesh, .04), noise(x * 6 + 3, y * 6, z * 6)), F = [.26, .5, .22];
  if (kind === 'dice') for (let k = 0; k < 3; k++) S.push(new Mesh().box(1, .95, 1, { round: .24, nu: 12, nv: 8, col: (u, v, x, y, z) => k < 2 && y > .4 ? skin : c()(u, v, x, y, z), surf: F }));
  if (kind === 'stick') S.push(new Mesh().box(3.4, .55, .55, { round: .25, nu: 10, nv: 6, col: (u, v, x, y, z) => y > .22 ? mix(skin, flesh, .3) : c()(u, v, x, y, z), surf: F }));
  if (kind === 'shred') for (let k = 0; k < 2; k++) S.push(new Mesh().tube(t => [(t - .5) * 2.6, .5 * sin(t * 3 + k), .3 * sin(t * 5 + k * 2)], () => .2, { nu: 5, nv: 7, col: k ? mix(skin, flesh, .5) : flesh, surf: F }));
  if (kind === 'mince') S.push(new Mesh().box(1, .8, 1, { round: .5, nu: 7, nv: 5, col: flesh, surf: F }), new Mesh().box(1, .8, 1, { round: .5, nu: 7, nv: 5, col: mix(skin, flesh, .25), surf: F }));
  if (kind === 'ribbon') for (let k = 0; k < 3; k++) S.push(new Mesh().surface(5, 30, (u, v) => { const a = v * (7 + k * 2), r = .55 + .45 * v; return [cos(a) * r, sin(a) * r, (v - .5) * 1.3 + (u - .5) * .75]; }, { col: (u) => u < .14 || u > .86 ? skin : flesh, surf: [.25, .7, .2], both: true }));
  if (kind === 'chunk') for (let k = 0; k < 3; k++) S.push(new Mesh().box(1.1, .9, 1, { round: .6, nu: 12, nv: 9, lump: .5, ls: 1.7, seed: k * 5, col: (u, v, x, y, z) => mix(flesh, skin, y > .28 ? .9 : .12 * noise(x * 5, y * 5, z * 5)), surf: F }));
  if (kind === 'slice') { const r = 1; S.push(slab(sec, skin, r, r, .16)); }
  return S;
}
const small = b => ['pile', 'drupe', 'cherry', 'cluster', 'berry'].includes(b.shape.kind) || (b.shape.r || 1) < .13;

// ---------- the public builder ----------
const CUTMAP = {
  whole: 'whole', halved: 'half', sliced: 'slice', diced: 'dice', julienned: 'stick', minced: 'mince', grated: 'shred', 'puréed': 'puree', 'in ribbons': 'ribbon', 'in wedges': 'wedge', crushed: 'chunk', powdered: 'powder',
  torn: 'torn', shredded: 'shredL', bruised: 'whole', 'as stems': 'stems', cracked: 'crack', slivered: 'sliver', flaked: 'flake', ground: 'ground', 'as a paste': 'puree', 'in strips': 'stick', 'in cubes': 'dice', 'in a block': 'whole', crumbled: 'chunkS', whipped: 'whip', shaved: 'ribbon', melted: 'melt', rolled: 'roll',
  'a dollop': 'sig', 'a swirl': 'puree', 'a smear': 'smear', 'a jarful': 'jarful', 'a thin layer': 'layer1',
  'by the drop': 'dropper', 'a splash': 'sig', 'a spoonful': 'spoon', 'a ladleful': 'ladle', 'a cupful': 'cup', 'a jugful': 'jug', 'a potful': 'pot', 'a mist': 'mist',
  'a pinch': 'pinch', 'a handful': 'handful', 'a drift': 'drift', 'a crust': 'crust', 'a ring': 'ring', 'a cloud': 'cloud',
  'in chips': 'chips', 'in chunks': 'chunksK', 'in shavings': 'shav', 'as sawdust': 'dust', 'as logs': 'whole', 'as embers': 'embers',
};
export function colorsOf(b, v) {
  const q = b.varieties[v]; let skin = hex(q.color || b.skin), flesh = hex(b.flesh);
  if (q.color && (b.skin === b.flesh || ['L', 'D', 'P', 'Q', 'G'].includes(b.group))) flesh = b.skin === b.flesh ? skin : labMix([[skin, .55], [flesh, .45]]);
  if (/red-?flesh/i.test(q.name)) flesh = skin;
  return { skin, flesh, sc: Math.max(.62, Math.min(1.25, Math.pow(q.scale, .8))) };
}

export function buildFood(b, v, cond, cut) {
  const F = { solid: new Mesh(), glass: null }, M = F.solid, R = rng(hash(b.id, v, 77)); const { skin, flesh, sc } = colorsOf(b, v);
  let kind = CUTMAP[cut] || 'whole'; const round = ROUNDY.has(b.shape.kind), tiny = small(b);
  if (kind === 'half' && !round) kind = b.group === 'G' || tiny ? 'crack' : b.group === 'B' ? 'half' : 'dice';
  if (kind === 'wedge' && (!round || b.shape.kind === 'long')) kind = 'chunk';
  if (kind === 'slice' && ['stalks', 'sticks', 'pod', 'sprig', 'flower'].includes(b.shape.kind)) kind = 'rounds';
  const spread = (tpls, n, s, rad = .5, h = .32, o = {}) => { for (const [x, y, z] of mound(n, rad, h, R)) M.stamp(tpls[Math.floor(R() * tpls.length)], T(x, y + s * .42, z, o.lie ? j(R, .45) : R() * 6, R() * 6, o.lie ? j(R, .45) : R() * 6, s * (.85 + R() * .3)), .92 + R() * .16); };
  switch (kind) {
    case 'whole': case 'sig': whole(F, b, skin, flesh, sc, R); break;
    case 'half': {
      if (b.group === 'B') { whole(F, b, skin, flesh, sc, R); break; }
      if (b.shape.kind === 'corn') { whole(F, b, skin, flesh, sc, R); break; }
      if (b.shape.kind === 'coco') { whole(F, b, skin, flesh, sc, R); break; }
      const long = b.shape.kind === 'long' || (b.shape.kind === 'pear' && b.shape.long), P = sil(b), rm = Math.max(P(.5)[0], P(.7)[0], P(.35)[0]), n = tiny || rm < .15 ? 4 : 2;
      if (long) for (let i = 0; i < Math.min(4, n + 1); i++) solid(M, b, sc * .95, skin, flesh, R, { arc: .5, m: T(0, rm * .9 * sc, (i - Math.min(3, n) / 2) * rm * 2.15 * sc, .15, .35 + j(R, .08), PI / 2).multiply(T(0, 0, 0, 0, i % 3 === 1 ? 0 : PI, 0)).multiply(T(0, 0, 0, 0, PI / 2, 0)) });
      else { solid(M, b, sc * (n > 2 ? .9 : 1), skin, flesh, R, { arc: .5, m: T(-rm * .75 * sc, rm * .98 * sc, 0, -.3, .42, 0).multiply(T(0, 0, 0, 0, PI, 0)) }); solid(M, b, sc * (n > 2 ? .9 : 1), skin, flesh, R, { arc: .5, m: T(rm * .95 * sc, rm * .42 * sc, rm * .55, -1.15, -.5, 0).multiply(T(0, 0, 0, 0, PI, 0)) }); if (n > 2) solid(M, b, sc * .9, skin, flesh, R, { arc: .5, m: T(0, rm * .5 * sc, rm * 1.6, -1.1, 0, 0).multiply(T(0, 0, 0, 0, PI, 0)) }); }
      break;
    }
    case 'wedge': { const P = sil(b), rm = Math.max(P(.5)[0], P(.7)[0]), n = 5; for (let i = 0; i < n; i++) { const a = -1.1 + i * .55; solid(M, b, sc * .95, skin, flesh, R, { arc: .15, m: T(sin(a) * .5, rm * .32 * sc, cos(a) * .36 - .12, 0, a + PI / 2 + .3, 0).multiply(T(0, 0, 0, 0, 0, PI / 2)).multiply(T(0, 0, 0, 0, -PI / 2 - .47, 0)).multiply(T(0, 0, 0)) }); } break; }
    case 'slice': {
      if (b.group === 'D' || (b.group === 'M' && b.shape.kind !== 'egg')) { const n = 6, meat = b.group === 'M', sec = meat ? sectionColor(b, skin, flesh) : null; const s = meat ? slab(sec, b.shape.kind === 'fish' ? hex(b.shape.back || '#5c6c78') : mix(flesh, CREAM, .4), .34, .24, .055) : new Mesh().box(.62, .05, .5, { round: .16, nu: 16, nv: 8, col: (u, v, x, y, z) => mix(flesh, tune(flesh, -.05), noise(x * 9, y * 9, z * 9)), surf: [.4, .55, .3] }); for (let i = 0; i < n; i++) M.stamp(s, T(-.42 + i * .16, .07 + i * .012, j(R, .02), .2, .25, .5)); break; }
      const P = sil(b), rm = tiny ? .16 : Math.min(.34, Math.max(.13, ...[.35, .5, .65].map(x => P(x)[0]))) * sc, s = slab(sectionColor(b, skin, flesh), skin, rm, rm, Math.max(.035, rm * .16)), n = rm < .2 ? 13 : 8;
      for (let i = 0; i < n; i++) { if (rm < .2) { const a = i * 2.4, q = Math.sqrt(i / n) * .42; M.stamp(s, T(cos(a) * q, .05 + .13 * (1 - q * 2), sin(a) * q * .85, j(R, .5), R() * 6, j(R, .5))); } else { const t = i / (n - 1), a = -1.25 + t * 2.5; M.stamp(s, T(sin(a) * .4, rm * .62 + .02 + i * .004, .26 - cos(a) * .34, 1.02, a * .55, 0).multiply(T(0, 0, 0, 0, i * .7, 0))); } } break;
    }
    case 'rounds': { const s = slab(sectionColor(b, skin, flesh), skin, 1, 1, .9); for (const [x, y, z] of mound(40, .46, .26, R)) M.stamp(s, T(x, y + .05, z, R() * 6, R() * 6, 0, Math.max(.05, (b.shape.r || .07) * .95)), .9 + R() * .2); break; }
    case 'dice': spread(pieceTemplates(b, skin, flesh, 'dice'), 26, .19, .5, .34); break;
    case 'stick': spread(pieceTemplates(b, skin, flesh, 'stick'), 38, .12, .4, .3, { lie: 1 }); break;
    case 'shred': spread(pieceTemplates(b, skin, flesh, 'shred'), 80, .085, .46, .38); break;
    case 'mince': spread(pieceTemplates(b, skin, flesh, 'mince'), 170, .07, .5, .3); break;
    case 'chunk': spread(pieceTemplates(b, skin, flesh, 'chunk'), 15, .29, .48, .28); break;
    case 'chunkS': spread(pieceTemplates(b, skin, flesh, 'chunk'), 46, .15, .5, .32); break;
    case 'ribbon': spread(pieceTemplates(b, skin, flesh, 'ribbon'), 11, .26, .44, .28); break;
    case 'puree': case 'whip': vessel(F, 'smallbowl', skin, R); swirl(F, kind === 'whip' ? mix(flesh, WHITE, .3) : labMix([[flesh, .65], [skin, .35]]), R, { h: kind === 'whip' ? .42 : .24 }); break;
    case 'smear': M.surface(40, 14, (u, v) => { const x = (u - .5) * 1.5, w = .3 * Math.pow(sin(PI * Math.min(.98, .08 + u * .85)), .5) * (1 - .3 * u), z = (v - .5) * 2 * w; return [x, .03 + .13 * Math.pow(1 - u, 1.4) * (1 - Math.pow(Math.abs(v - .5) * 2, 3)) + .022 * sin(v * 34) * (1 - Math.abs(v - .5) * 2) + (Math.abs(v - .5) > .49 ? -.03 : 0), z + .1 * sin(u * 3)]; }, { col: (u, v, x, y, z) => mix(tune(skin, -.05), tune(skin, .05), .5 + .5 * sin(v * 34)), surf: [.22, .4, .1], both: true }); break;
    case 'jarful': vessel(F, 'jar', skin, R); break;
    case 'layer1': M.lathe([[0, .1], [.5, .1], [.56, .07], [.56, 0], [0, 0]], { nu: 48, sub: 3, lobes: 5, dep: .05, col: (u, v, x, y, z) => mix(tune(skin, -.04), tune(skin, .05), noise(x * 6, y * 6, z * 6)), surf: [.2, .4, .15] }); break;
    case 'melt': vessel(F, 'smallbowl', skin, R); M.disc(.4, { y: .25, col: (r, a) => mix(flesh, tune(flesh, .07), noise(cos(a) * r * 4, sin(a) * r * 4, 1)), surf: [.08, .5, .02], h: v => .02 * (1 - v) }); break;
    case 'powder': powderHeap(M, labMix([[flesh, .55], [tune(skin, -.03), .45]]), R, {}); break;
    case 'ground': powderHeap(M, labMix([[flesh, .6], [skin, .4]]), R, { grainy: 1, h: .36 }); break;
    case 'torn': { const lf = b.shape; for (const [x, y, z] of mound(24, .5, .32, R)) M.leaf(.24, .13, { bend: .5 + R(), ruf: .7, lobe: .3, col: tune(skin, j(R, .05)), m: T(x, y + .04, z, R() * 2.4, R() * 6, 0), nv: 6, nu: 5 }); break; }
    case 'shredL': spread([new Mesh().leaf(3.4, .3, { bend: 2, ruf: .4, col: skin, nv: 9, nu: 2 }), new Mesh().leaf(3, .26, { bend: 1.4, col: tune(skin, .09), nv: 8, nu: 2 })], 60, .11, .42, .36); break;
    case 'stems': spread([new Mesh().tube(t => [(t - .5) * 8, .3 * sin(t * 3), 0], () => .32, { nu: 7, nv: 6, col: tune(skin, .12, .85), surf: WET })], 34, .095, .3, .26, { lie: 1 }); break;
    case 'crack': case 'sliver': case 'flake': { const gs = b.shape.s || .14, base = labMix([[flesh, .6], [skin, .4]]); const t = kind === 'sliver' ? grain('grain', flesh, [.45, .4, .3]) : kind === 'flake' ? grain('flake', base, [.6, .4, .4]) : new Mesh().box(1, .6, .8, { round: .6, nu: 9, nv: 6, lump: .3, col: (u, v, x, y) => y > .12 ? flesh : skin, surf: [.5, .35, .4] }); const s = Math.max(.05, gs * (kind === 'flake' ? 1 : .72)); cushion(M, t, Math.min(220, Math.round(.9 / (s * s) * .55)), s, .46, .26, R, { ax: 1.5 }); break; }
    case 'dropper': case 'ladle': case 'cup': case 'jug': case 'pot': case 'mist': vessel(F, kind, skin, R); break;
    case 'spoon': if (b.group === 'Q' || b.group === 'C') vessel(F, 'spoon', skin, R, { sc: 1.25 }); else { vessel(F, 'spoon', skin, R, { sc: 1.25 }); const f = M.count; const F2 = { solid: new Mesh() }; if (b.shape.kind === 'pile') cushion(F2.solid, grain(b.shape.el, skin, [.5, .3, .4]), Math.min(60, Math.round(.05 / (b.shape.s * b.shape.s) * 1.6)), b.shape.s, .22, .12, R); else powderHeap(F2.solid, skin, R, { r: .25, h: .2, cry: b.shape.cry }); M.stamp(F2.solid, T(0, .14, 0)); } break;
    case 'pinch': case 'handful': case 'drift': case 'cloud': case 'ring': case 'crust': {
      const am = { pinch: .28, handful: .8, drift: 1.2, cloud: .7, ring: 1, crust: 1 }[kind], sh = b.shape.kind;
      if (kind === 'ring' || kind === 'crust') { const isP = sh === 'pile', gr = isP ? grain(b.shape.el, skin, [.5, .3, .4]) : grain('sphere', tune(skin, .02), [.8, .3, .8]); const s = isP ? b.shape.s : .05, n = Math.min(240, Math.round(.62 / (s * s))); cushion(M, gr, n, s, .55, kind === 'ring' ? .12 : .02, R, { ring: kind === 'ring' ? .55 : 0, ax: 1.2 }); if (!isP) { if (kind === 'ring') M.surface(60, 12, (u, v) => { const a = u * TAU, p = v * PI, r = .43 + cos(p) * .13; return [cos(a) * r, sin(p) * .15 * (1 + .2 * noise(a * 4, p, 1)), sin(a) * r]; }, { wrap: true, flip: true, col: (u, v, x, y, z) => mix(tune(skin, -.05), tune(skin, .05), noise(x * 22, y * 22, z * 22)), surf: [.95, .15, 1.2], both: true }); else powderHeap(M, skin, R, { r: .56, h: .09 }); } }
      else if (sh === 'pile' || sh === 'powder' || sh === 'threads' || sh === 'clove') whole(F, b, skin, flesh, sc, R, am);
      else whole(F, b, skin, flesh, sc * (kind === 'pinch' ? .7 : 1), R);
      if (kind === 'cloud') { const gr = grain(sh === 'pile' ? b.shape.el : 'sphere', skin, [.7, .3, .3]), s = sh === 'pile' ? b.shape.s * .8 : .024; for (let i = 0; i < 46; i++) { const a = R() * TAU, q = .15 + R() * .5; M.stamp(gr, T(cos(a) * q, .35 + R() * .6, sin(a) * q * .6, R() * 6, R() * 6, 0, s * (.6 + R() * .7))); } }
      break;
    }
    case 'roll': { const sec = (r, a) => mix(flesh, tune(skin, -.05), Math.pow(.5 + .5 * sin(r * 30 + a), 4)); const s = slab(sec, skin, .19, .19, .5); for (let i = 0; i < 5; i++) M.stamp(s, T(-.4 + (i % 3) * .4, .19 + (i > 2 ? .32 : 0), i > 2 ? 0 : .02, 1.57, 0, 0)); break; }
    case 'chips': spread([new Mesh().box(1.6, .3, 1, { round: .3, nu: 10, nv: 6, lump: .2, col: (u, v, x, y, z) => mix(flesh, skin, noise(x * 2, y * 9, z * 14)), surf: [.9, 0, .9] })], 40, .15, .52, .3); break;
    case 'chunksK': spread([new Mesh().box(1.2, .9, 1, { round: .3, nu: 14, nv: 8, lump: .15, col: (u, v, x, y, z) => y > .3 ? skin : mix(flesh, tune(flesh, -.1), noise(x * 3, y * 20, z * 20)), surf: [.9, 0, .9] })], 13, .33, .46, .26); break;
    case 'shav': spread(pieceTemplates(b, skin, flesh, 'ribbon'), 20, .2, .46, .32); break;
    case 'dust': powderHeap(M, flesh, R, { grainy: 1 }); break;
    case 'embers': { const c = new Mesh().box(1.1, .8, .9, { round: .5, nu: 14, nv: 9, lump: .3, ls: 3, col: (u, v, x, y, z) => { const h = fbm(x * 4, y * 4, z * 4); return h > .47 ? mix(hex('#e84a14'), hex('#ffc050'), (h - .47) * 5) : hex('#2a2220'); }, surf: [.8, .8, 1] }); spread([c], 20, .27, .48, .24); break; }
    default: whole(F, b, skin, flesh, sc, R);
  }
  applyCondition(F, b, cond, R);
  // settle on the shelf at a common size
  const bb = M.bounds(); if (F.glass && F.glass.count) { const q = F.glass.bounds(); for (let i = 0; i < 3; i++) { bb.min[i] = Math.min(bb.min[i], q.min[i]); bb.max[i] = Math.max(bb.max[i], q.max[i]); } }
  const wx = Math.max(bb.max[0] - bb.min[0], (bb.max[2] - bb.min[2]) * .85), hy = bb.max[1] - bb.min[1];
  const k = Math.min(1.38 / wx, 1.34 / hy, 1.75), cx = (bb.max[0] + bb.min[0]) / 2, cz = (bb.max[2] + bb.min[2]) / 2; const m = T(-cx * k, -bb.min[1] * k, -cz * k, 0, 0, 0, k);
  M.transform(m); if (F.glass) F.glass.transform(m);
  return F;
}

// ---------- what curing, smoking, freezing and so on do to the look ----------
export function condLook(cond) {
  const S = {
    'sun-dried': { d: -.09, ch: .92, r: .8, wr: .055, bump: .9 }, 'air-dried': { d: -.08, ch: .9, r: .7, wr: .035, bump: .8 }, smoked: { mix: ['#4c2410', .36], r: .38, var: 1 }, pickled: { mix: ['#c8b84c', .24], r: .12, sss: .3 }, fermented: { mix: ['#7c6c3c', .22], r: .16, spots: ['#f4f0dc', .8], d: -.02 },
    frozen: { frost: .62, r: .42 }, charred: { char: .55, r: .6 }, candied: { ch: 1.25, d: .02, r: .06, sss: .5, spots: ['#ffffff', .77] }, 'salt-cured': { d: -.05, r: .5, spots: ['#ffffff', .7] }, blanched: { d: .06, ch: 1.12, r: .18, sss: .2 }, 'honey-soaked': { mix: ['#d88a18', .32], r: .06, sss: .4 }, 'slow-aged': { mix: ['#3c2414', .3], r: .42, wr: .02 },
    aged: { mix: ['#6c4420', .24], r: .55, wr: .01 }, 'dry-aged': { mix: ['#381418', .34], r: .6, wr: .02 }, brined: { d: .03, r: .14, sss: .2 }, salted: { spots: ['#ffffff', .7], r: .45 }, marinated: { mix: ['#a8481c', .25], r: .18, spots: ['#7c2414', .74] }, 'spice-rubbed': { mix: ['#a83c14', .38], r: .85, spots: ['#5c1c0c', .66], bump: 1.2 }, 'herb-rubbed': { spots: ['#3c6c24', .62], r: .6, bump: .9 },
    toasted: { mix: ['#6c3410', .34], r: .55, var: 1 }, soaked: { d: .03, r: .1, sss: .3 }, sprouted: { d: .02, r: .4, sprout: 1 }, buttered: { mix: ['#f0c850', .14], r: .12 }, 'day-old': { d: -.04, ch: .8, r: .9 }, seeded: { spots: ['#f0e4b8', .68], r: .7, bump: 1 },
    chilled: { frost: .16 }, reduced: { d: -.1, ch: 1.1 }, spiced: { mix: ['#a8541c', .3] }, 'herb-infused': { mix: ['#6c8c2c', .28] }, sweetened: { d: .03 }, 'stone-ground': { spots: ['#6c5030', .74] }, sifted: { d: .04, ch: .9 }, damp: { d: -.07, r: .3 }, seasoned: { mix: ['#6c4424', .2] },
  };
  return S[cond];
}
function applyCondition(F, b, cond, R) {
  const L = condLook(cond), M = F.solid; if (!L) return;
  const sd = R() * 60, n = M.count, mc = L.mix && hex(L.mix[0]), sp = L.spots && hex(L.spots[0]), keep = M.keep, soft = !!keep;
  for (let i = 0; i < n; i++) {
    const o = i * 3, x = M.p[o], y = M.p[o + 1], z = M.p[o + 2]; let c = [M.c[o], M.c[o + 1], M.c[o + 2]];
    if (keep && keep.has(i)) continue; // leave the crockery alone
    if (L.d || L.ch) c = tune(c, L.d || 0, L.ch || 1);
    if (mc) c = mix(c, mc, L.mix[1] * (L.var ? .4 + 1.1 * fbm(x * 3 + sd, y * 3, z * 3) : 1));
    if (L.char) { const q = fbm(x * 4.5 + sd, y * 4.5, z * 4.5) + M.n[o + 1] * .1; c = mix(c, CHAR, Math.max(0, Math.min(.96, (q - .47) * 7))); }
    if (L.frost) { const q = L.frost * (.35 + .5 * Math.max(0, M.n[o + 1]) + .75 * (fbm(x * 7 + sd, y * 7, z * 7) - .3)); c = mix(c, ICE, Math.max(0, Math.min(.92, q))); }
    if (L.wr && !soft) { const q = (Math.abs(noise(x * 9 + sd, y * 9, z * 9) - .5) * 2 - .5) * L.wr * 1.6; M.p[o] += M.n[o] * q; M.p[o + 1] += M.n[o + 1] * q; M.p[o + 2] += M.n[o + 2] * q; c = mix(c, tune(c, -.12), .5 - q * 6); }
    M.c[o] = c[0]; M.c[o + 1] = c[1]; M.c[o + 2] = c[2];
    if (L.r !== undefined) M.s[o] = L.r; if (L.sss) M.s[o + 1] = Math.min(1, M.s[o + 1] + L.sss); if (L.bump) M.s[o + 2] = Math.max(M.s[o + 2], L.bump); if (L.wr) M.s[o + 2] = Math.max(M.s[o + 2], .9);
  }
  if (sp && b.group !== 'Q') { // crystals, herb flecks and seeds that sit on the surface
    const fl = new Mesh().box(1, .7, .9, { round: .6, nu: 5, nv: 3, col: sp, surf: [.3, .5, 0] }), lo = M.bounds(); let left = 120, guard = 1500; const size = .026 * Math.max(.6, (lo.max[0] - lo.min[0]) / 1.1);
    while (left > 0 && guard--) { const i = Math.floor(R() * n), o = i * 3; if (M.n[o + 1] < -.1 || (keep && keep.has(i))) continue; M.stamp(fl, T(M.p[o] + M.n[o] * .006, M.p[o + 1] + M.n[o + 1] * .006, M.p[o + 2] + M.n[o + 2] * .006, R() * 6, R() * 6, 0, size * (.5 + R())), .8 + R() * .35); left--; }
  }
  if (L.sprout && b.shape.kind === 'pile') { const t = new Mesh().tube(t => [.5 * sin(t * 3), t * 1.6, .3 * t], t => .13 * (1 - .6 * t), { nu: 5, nv: 6, col: hex('#f6f8e4'), surf: WET }); const bb = M.bounds(); for (let i = 0; i < 26; i++) { const k = Math.floor(R() * n) * 3; if (M.p[k + 1] > bb.max[1] * .25) M.stamp(t, T(M.p[k], M.p[k + 1], M.p[k + 2], j(R, .9), R() * 6, 0, Math.max(.06, (b.shape.s || .12) * .8))); } }
}

