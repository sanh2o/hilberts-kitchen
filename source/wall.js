// The endless wall: a pool of lit alcoves that is re-dressed as you scroll.
import { THREE, NOISE } from './materials.js';
import { FOODS, FAMILIES, PROCESSES, ELEMENTS, describe, hash } from './engine.js';
import { buildFood } from './food_models.js';
import { ICONS } from './icons.js';

export const CW = 2.0, CH = 2.42;
const AR = .74, Y0 = .47, STR = 1.0, MAX = 200, RC = 17;

const archPath = (P, r, y0, st) => { P.moveTo(-r, y0); P.lineTo(-r, y0 + st); P.absarc(0, y0 + st, r, Math.PI, 0, true); P.lineTo(r, y0); P.lineTo(-r, y0); return P; };

export function tileMaterial() {
  const m = new THREE.MeshStandardMaterial({ roughness: .2, metalness: 0, envMapIntensity: 1.15 });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aCell; varying vec2 vTile; varying float vFace;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvTile = position.xy + aCell * vec2(${CW.toFixed(3)}, -${CH.toFixed(3)}); vFace = normal.z;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vTile; varying float vFace;' + NOISE + `
      float gEdge; vec2 gId; vec2 gF;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 ts = vec2(${(CW / 8).toFixed(4)}, ${(CH / 10).toFixed(4)}); gId = floor(vTile / ts); gF = fract(vTile / ts) - .5;
        vec2 d = abs(gF); float jn = hk_n(vec3(vTile * 9., 3.)) * .012; gEdge = smoothstep(.462 + jn, .484 + jn, max(d.x, d.y));
        float r1 = hk_h(vec3(gId, 1.)), r2 = hk_n(vec3(vTile * 2.1, 7.)), r3 = hk_n(vec3(vTile * 17., 2.));
        vec3 gl = diffuseColor.rgb * (.62 + .62 * r1 + .22 * r2) ; gl = mix(gl, gl * gl * 1.5 + .012, .28 * r3);
        diffuseColor.rgb = mix(gl, diffuseColor.rgb * .22 + vec3(.05, .048, .04), gEdge);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.1 + .16 * hk_h(vec3(gId, 5.)), .95, gEdge);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec2 tl = vec2(hk_h(vec3(gId, 8.)), hk_h(vec3(gId, 9.))) - .5; vec2 wv = vec2(hk_n(vec3(vTile * 7., 1.)), hk_n(vec3(vTile * 7., 4.))) - .5;
          vec2 bv = smoothstep(vec2(.36), vec2(.48), abs(gF)) * sign(gF);
          if (vFace > .5) normal = normalize(normal + vec3(tl * .13 + wv * .1 + bv * .5 * (1. - gEdge), 0.)); }`);
  };
  return m;
}
function nicheGeometry() {
  // a half-round alcove with a domed top, seen from inside
  const p = [], n = [], ix = [], v = [], NU = 22, NV = 18;
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    const a = Math.PI + i / NU * Math.PI, t = j / NV; let x, y, z, nx, ny, nz; const st = STR / (STR + AR * 1.35);
    if (t < st) { const q = t / st; x = Math.cos(a) * AR; z = Math.sin(a) * AR; y = Y0 + q * STR; nx = -Math.cos(a); nz = -Math.sin(a); ny = 0; }
    else { const f = (t - st) / (1 - st) * Math.PI / 2; x = Math.cos(a) * Math.cos(f) * AR; z = Math.sin(a) * Math.cos(f) * AR; y = Y0 + STR + Math.sin(f) * AR; nx = -Math.cos(a) * Math.cos(f); nz = -Math.sin(a) * Math.cos(f); ny = -Math.sin(f); }
    p.push(x, y, z); n.push(nx, ny, nz);
  }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; ix.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(ix); return g;
}
function sillGeometry() { const s2 = new THREE.Shape(); s2.moveTo(-AR - .07, -.24); s2.quadraticCurveTo(0, -.36, AR + .07, -.24); s2.lineTo(AR + .02, .0); s2.absarc(0, 0, AR, 0, Math.PI, false); s2.closePath(); const g = new THREE.ExtrudeGeometry(s2, { depth: .07, bevelEnabled: true, bevelSize: .014, bevelThickness: .014, bevelSegments: 2, curveSegments: 24 }); g.rotateX(-Math.PI / 2); g.translate(0, Y0 - .075, 0); return g; }

const lum = c => new THREE.Color(c);

export class Wall3D {
  constructor(scene, { foodMat, glassMat }) {
    this.scene = scene; this.foodMat = foodMat; this.glassMat = glassMat; this.group = new THREE.Group(); scene.add(this.group);
    const face = new THREE.Shape(); face.moveTo(-CW / 2, 0); face.lineTo(CW / 2, 0); face.lineTo(CW / 2, CH); face.lineTo(-CW / 2, CH); face.closePath(); face.holes.push(archPath(new THREE.Path(), AR, Y0, STR));
    const fg = new THREE.ExtrudeGeometry(face, { depth: .1, bevelEnabled: false, curveSegments: 22 }); fg.translate(0, 0, -.1);
    const trimPts = []; for (let i = 0; i <= 6; i++) trimPts.push(new THREE.Vector3(-AR, Y0 + STR * i / 6, 0)); for (let i = 1; i <= 22; i++) { const a = Math.PI - i / 22 * Math.PI; trimPts.push(new THREE.Vector3(Math.cos(a) * AR, Y0 + STR + Math.sin(a) * AR, 0)); } for (let i = 5; i >= 0; i--) trimPts.push(new THREE.Vector3(AR, Y0 + STR * i / 6, 0));
    const tg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trimPts, false, 'catmullrom', .1), 60, .034, 8);
    this.tile = tileMaterial();
    this.niche = new THREE.MeshStandardMaterial({ roughness: .85, envMapIntensity: .35, side: THREE.DoubleSide });
    this.niche.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aGlow; varying float vGlow; varying vec3 vN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = aGlow; vN = position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow; varying vec3 vN;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          { float up = smoothstep(${Y0.toFixed(2)}, ${(Y0 + STR + AR * .6).toFixed(2)}, vN.y); float cone = exp(-abs(vN.x) * 1.5) * up; totalEmissiveRadiance += diffuse * vColor * vGlow * (.1 + .34 * up + .42 * cone) ; }`);
    };
    this.brass = new THREE.MeshStandardMaterial({ color: '#d8a94e', metalness: 1, roughness: .24, envMapIntensity: 1.5 });
    this.brass.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aGlow; varying float vGlow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = aGlow;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1., .68, .26) * max(0., vGlow - .72) * 1.5;'); };
    this.marble = new THREE.MeshStandardMaterial({ color: '#eef0ea', roughness: .22, envMapIntensity: .9 });
    const inst = (g, m, sh) => { const q = new THREE.InstancedMesh(g, m, MAX); q.frustumCulled = false; q.castShadow = sh; q.receiveShadow = true; this.group.add(q); return q; };
    this.aCell = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 2), 2); this.aGlow = new THREE.InstancedBufferAttribute(new Float32Array(MAX), 1);
    const ng = nicheGeometry(); fg.setAttribute('aCell', this.aCell); ng.setAttribute('aGlow', this.aGlow); tg.setAttribute('aGlow', this.aGlow);
    this.iFace = inst(fg, this.tile, true); this.iNiche = inst(ng, this.niche, false); this.iTrim = inst(tg, this.brass, false); this.iSill = inst(sillGeometry(), this.marble, true);
    for (const q of [this.iFace, this.iNiche]) q.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3).fill(1), 3);
    this.plaqueGeo = new THREE.PlaneGeometry(1.62, .3); this.badgeGeo = new THREE.CircleGeometry(.185, 28);
    this.cells = new Map(); this.free = []; this.cache = new Map(); this.iconTex = new Map(); this.queue = [];
    this.segs = []; this.px = 0; this.py = 0; this.fast = false; this.dim = 0; this.time = 0; this.built = 0;
  }
  // seg: { wall, glaze, from } - columns from "from" onward belong to this wing
  segAt(c) { let s = this.segs[0]; for (const q of this.segs) if (c >= q.from) s = q; return s; }
  setWing(wall, glaze) { this.segs = [{ wall, glaze: lum(glaze), from: -1e9, off: 0, roff: 0 }]; this.edits?.clear(); for (const k of [...this.cells.keys()]) this.drop(k); }
  addWing(wall, glaze, from, off = 0, roff = 0) { this.segs.push({ wall, glaze: lum(glaze), from, off, roff }); this.segs.sort((a, b) => a.from - b.from); }
  onlyWing(wall) { const s = this.segs.find(q => q.wall === wall); if (s) { s.from = -1e9; this.segs = [s]; } }
  clearEdits(keep) { if (!this.edits) return; for (const k of [...this.edits.keys()]) if (k !== keep) this.edits.delete(k); }
  reset() { for (const k of [...this.cells.keys()]) this.drop(k); }
  item(r, c) { const s = this.segAt(c); return s.wall.at(r + s.roff, c + s.off); }
  override(r, c, data) { (this.edits ||= new Map()).set(r + ',' + c, data); const q = this.cells.get(r + ',' + c); if (q) { q.data = data; q.need = true; q.pop = .55; this.dress(q, true); } }
  dataAt(r, c) { return this.edits?.get(r + ',' + c) || this.item(r, c); }
  key(d) { const f = describe(d, d.k); return `${d.b}|${f.v}|${f.cond}|${f.cut}`; }
  food(d) {
    const key = this.key(d); let q = this.cache.get(key);
    if (!q) {
      const f = describe(d, d.k), F = buildFood(f.food, f.v, f.cond, f.cut); q = { key, solid: F.solid.geometry(), glass: F.glass && F.glass.count ? F.glass.geometry() : null, use: 0 }; this.built++;
      if (this.cache.size > (this.cap || 360)) for (const [k, e] of this.cache) { if (e.use <= 0) { e.solid.dispose(); e.glass?.dispose(); this.cache.delete(k); if (this.cache.size <= (this.cap || 360) - 30) break; } }
    } else this.cache.delete(key);
    this.cache.set(key, q); return q;
  }
  has(d) { return this.cache.has(this.key(d)); }
  drop(k) { const q = this.cells.get(k); if (!q) return; this.cells.delete(k); q.g.visible = false; if (q.food) { q.food.use--; q.food = null; } this.free.push(q); }
  make() {
    const g = new THREE.Group(), solid = new THREE.Mesh(undefined, this.foodMat), glass = new THREE.Mesh(undefined, this.glassMat), holder = new THREE.Group(); solid.castShadow = solid.receiveShadow = true; glass.renderOrder = 2;
    const cv = document.createElement('canvas'); cv.width = 432; cv.height = 80; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const plaque = new THREE.Mesh(this.plaqueGeo, new THREE.MeshStandardMaterial({ map: tex, roughness: .35, envMapIntensity: .6, transparent: true })); plaque.position.set(0, .2, .03);
    const badge = new THREE.Mesh(this.badgeGeo, new THREE.MeshStandardMaterial({ roughness: .25, envMapIntensity: .8 })); badge.position.set(0, Y0 + STR + AR + .0, .06);
    holder.add(solid, glass); g.add(holder, plaque, badge); this.group.add(g); return { g, holder, solid, glass, plaque, badge, cv, tex, pop: 0, spin: 0, f: 0 };
  }
  icon(name, col) {
    const k = name + col; if (!this.iconTex.has(k)) {
      const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#c79a45'; x.fillRect(0, 0, 128, 128); x.beginPath(); x.arc(64, 64, 56, 0, 7); x.fillStyle = '#f7f8f3'; x.fill(); x.beginPath(); x.arc(64, 64, 50, 0, 7); x.strokeStyle = col; x.lineWidth = 3; x.stroke(); x.translate(25, 25); x.scale(3.25, 3.25); x.lineWidth = 1.9; x.lineCap = x.lineJoin = 'round';
      if (name[0] === '#') { x.beginPath(); x.arc(12, 12, 8, 0, 7); x.fillStyle = name; x.fill(); } else x.stroke(new Path2D(ICONS[name])); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; this.iconTex.set(k, t);
    } return this.iconTex.get(k);
  }
  dress(q, now) { // food, plaque and badge for this alcove
    const d = q.data; let f = null;
    if (now || this.has(d)) { f = this.food(d); q.need = false; q.fake = false; }
    else if (this.fast && this.cache.size > 20) { const a = [...this.cache.values()]; f = a[hash(q.r, q.c) % a.length]; q.fake = true; q.need = true; }
    else q.need = true;
    if (f !== q.food) { if (q.food) q.food.use--; q.food = f; if (f) f.use++; }
    q.holder.visible = !!f; if (f) { q.solid.geometry = f.solid; q.glass.visible = !!f.glass; if (f.glass) q.glass.geometry = f.glass; }
    if (!this.fast || now) this.label(q);
  }
  label(q) {
    const d = q.data, s = describe(d, d.k), key = d.p + s.name; if (q.lab === key) return; q.lab = key;
    const x = q.cv.getContext('2d'), W = 432, H = 80, el = d.p === undefined ? null : ELEMENTS[PROCESSES[d.p].el]; x.clearRect(0, 0, W, H); x.beginPath(); x.roundRect(4, 4, W - 8, H - 8, 14); x.fillStyle = '#f7f8f3'; x.fill(); x.lineWidth = 3; x.strokeStyle = '#b98a35'; x.stroke();
    const name = s.name.charAt(0).toUpperCase() + s.name.slice(1); let size = 38; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#10231f'; x.font = `500 ${size}px Jost, sans-serif`; let w = x.measureText(name).width;
    if (w > W - 36) { size = Math.max(24, size * (W - 36) / w); x.font = `500 ${size}px Jost, sans-serif`; w = x.measureText(name).width; }
    if (w > W - 30) { const ws = name.split(' '); let a = '', b = ''; for (const t of ws) if ((a + ' ' + t).length <= name.length / 2 + 3 && !b) a += (a ? ' ' : '') + t; else b += (b ? ' ' : '') + t; x.font = '500 25px Jost, sans-serif'; x.fillText(a, W / 2, 28, W - 30); x.fillText(b, W / 2, 55, W - 30); } else x.fillText(name, W / 2, H / 2 + 2);
    q.tex.needsUpdate = true;
    q.badge.material.map = d.p === undefined ? this.icon(FAMILIES[s.food.fam].color, '#10231f') : this.icon(PROCESSES[d.p].icon, el.ink); q.badge.material.needsUpdate = !q.bm; q.bm = 1;
  }
  place(r, c, z = 0) { const th = (c - this.px) * CW / RC, R = RC - z; return { x: Math.sin(th) * R, y: (this.py - r) * CH - CH * .5, z: RC - Math.cos(th) * R, th }; }
  update(dt, cam, vx, vy, focus) {
    this.time += dt; const need = new Set(), r0 = Math.floor(this.py - vy), r1 = Math.ceil(this.py + vy), c0 = Math.floor(this.px - vx), c1 = Math.ceil(this.px + vx); let i = 0, budget = this.slow ? 80 : this.fast ? 1 : 3; const t0 = performance.now(), M = this._m ||= new THREE.Matrix4(), Q = this._q ||= new THREE.Quaternion(), Yx = this._y ||= new THREE.Vector3(0, 1, 0), P = this._p ||= new THREE.Vector3(), One = this._o ||= new THREE.Vector3(1, 1, 1), C = this._c ||= new THREE.Color();
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) need.add(r + ',' + c);
    for (const k of [...this.cells.keys()]) if (!need.has(k)) this.drop(k);
    const order = []; for (const k of need) { let q = this.cells.get(k); if (!q) { q = this.free.pop() || this.make(); [q.r, q.c] = k.split(',').map(Number); q.g.visible = true; q.data = this.dataAt(q.r, q.c); q.pop = this.fast ? 1 : 0; q.f = 0; q.lab = null; q.spin = (hash(q.r, q.c, 3) % 100) / 100 * .5 - .25; this.cells.set(k, q); this.dress(q, false); } order.push(q); }
    if (this.queue.length && performance.now() - t0 < 5) { const d = this.queue.shift(); if (!this.has(d)) { this.food(d); budget--; } }
    if (!this.fast || budget > 0) { const w = order.filter(q => q.need && (!this.fast || !q.fake)).sort((a, b) => (a.r - this.py) ** 2 + (a.c - this.px) ** 2 - (b.r - this.py) ** 2 - (b.c - this.px) ** 2); for (const q of w) { if (budget <= 0 || performance.now() - t0 > (this.slow ? 1e9 : 7)) break; if (!this.has(q.data)) budget--; const wasFake = q.fake; this.dress(q, true); q.pop = wasFake ? .8 : 0; } }
    for (const q of order) {
      const sg = this.segAt(q.c), { x, y, z, th } = this.place(q.r, q.c), isF = focus && q.r === focus.r && q.c === focus.c, d = q.data; q.f += ((isF ? 1 : 0) - q.f) * Math.min(1, dt * 8); q.pop += (1 - q.pop) * Math.min(1, dt * 9);
      Q.setFromAxisAngle(Yx, -th); P.set(x, y, z); M.compose(P, Q, One); if (i < MAX) { this.iFace.setMatrixAt(i, M); this.iNiche.setMatrixAt(i, M); this.iTrim.setMatrixAt(i, M); this.iSill.setMatrixAt(i, M); this.aCell.setXY(i, ((q.c % 512) + 512) % 512, ((q.r % 512) + 512) % 512); this.aGlow.setX(i, (.66 + .5 * q.f) * (1 - this.dim * .55)); this.iFace.setColorAt(i, sg.glaze); const el = d.p === undefined ? FAMILIES[FOODS[d.b].fam].color : ELEMENTS[PROCESSES[d.p].el].light; C.set(el); C.lerp(C2, d.p === undefined ? .72 : .3); this.iNiche.setColorAt(i, C); }
      i++;
      q.g.position.copy(P); q.g.quaternion.copy(Q); if (isF) q.spin += dt * .55; const s = .8 * (.2 + .8 * q.pop) * (1 + .2 * q.f); q.holder.scale.setScalar(s); q.holder.position.set(0, Y0 + .004 + q.f * .03, -.13 + .42 * q.f); q.holder.rotation.set(0, q.spin, 0);
    }
    const n = Math.min(i, MAX); for (const m of [this.iFace, this.iNiche, this.iTrim, this.iSill]) { m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } this.aCell.needsUpdate = this.aGlow.needsUpdate = true;
    this.pending = order.filter(q => q.need).length;
  }
}
const C2 = new THREE.Color('#fbf3df');
