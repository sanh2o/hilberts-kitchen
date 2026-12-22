// The pass: a marble counter where the finished dish is revealed. Also renders thumbnails.
import { THREE, NOISE } from './materials.js';
import { buildDish } from './dish_models.js';
import { buildFood } from './food_models.js';
import { describe } from './engine.js';

function marbleMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: '#f2f3ee', roughness: .14, envMapIntensity: .8 });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;' + NOISE).replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 q = vW * .55; float w = hk_n(q * 1.3) + .5 * hk_n(q * 3.1) + .25 * hk_n(q * 7.); float v = abs(hk_n(q * 1.1 + w * 1.7) - .5) * 2.; float v2 = abs(hk_n(q * 2.7 + w * 1.3 + 9.) - .5) * 2.;
        float k = pow(1. - v, 14.) * .55 + pow(1. - v2, 22.) * .3 + .06 * w; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.24, .3, .29), clamp(k, 0., .75)); }`);
  }; return m;
}
function vapour() {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, a: { value: 0 }, col: { value: new THREE.Color('#ffffff') }, mode: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vUv; uniform float t, a, mode; uniform vec3 col; ${NOISE}
      void main(){ vec2 p = vUv; float x = (p.x - .5) * 2.; 
        if (mode < .5) { float sw = (hk_n(vec3(p.y * 2.4 - t * .32, t * .16, 1.)) - .5) * .9 * p.y; x += sw; float n = hk_n(vec3(x * 3.2, p.y * 3. - t * .55, t * .12)) * .62 + hk_n(vec3(x * 7., p.y * 6.5 - t * .95, t * .2)) * .38; float w = .22 + .5 * p.y; float body = exp(-x * x / (w * w)) * smoothstep(0., .16, p.y) * pow(1. - p.y, 1.15); float al = smoothstep(.36, .8, n) * body; gl_FragColor = vec4(col, al * a); }
        else { float n = hk_n(vec3(x * 4., p.y * 3.6 - t * 2.2, t * .6)) * .65 + hk_n(vec3(x * 9., p.y * 8. - t * 3.6, 2.)) * .35; float w = .75 * (1. - p.y * .85); float f = smoothstep(.0, .55, (1. - x * x / (w * w + .001)) * (1.05 - p.y) * (.35 + n) - p.y * .42); vec3 c = mix(vec3(.12, .3, 1.), vec3(1., .62, .18), smoothstep(.05, .75, p.y + n * .3 - .1)); gl_FragColor = vec4(c * .8, f * a * .62 * smoothstep(0., .1, p.y)); } }` });
  return m;
}
export class Stage {
  constructor(scene, mats, dishMat) {
    this.g = new THREE.Group(); this.g.visible = false; scene.add(this.g); this.mats = mats; this.dishMat = dishMat;
    const top = new THREE.Mesh(new THREE.BoxGeometry(18, .28, 9), marbleMaterial()); top.position.set(0, -.14, 1.85); top.receiveShadow = true; this.g.add(top);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(16, .05, .05), new THREE.MeshStandardMaterial({ color: '#d8a94e', metalness: 1, roughness: .22, envMapIntensity: 1.5 })); lip.position.set(0, -.3, 6.4); this.g.add(lip);
    this.front = new THREE.Mesh(new THREE.BoxGeometry(16, 3, .1), new THREE.MeshStandardMaterial({ color: '#17594a', roughness: .4 })); this.front.position.set(0, -1.8, 6.2); this.g.add(this.front);
    this.dish = new THREE.Group(); this.g.add(this.dish);
    const silver = new THREE.MeshStandardMaterial({ color: '#e4e6e4', metalness: 1, roughness: .1, envMapIntensity: 1.5 }), pts = []; for (let i = 0; i <= 26; i++) { const a = i / 26 * Math.PI / 2; pts.push(new THREE.Vector2(Math.cos(a) * 1.44, .06 + Math.sin(a) * 1.36)); } pts.unshift(new THREE.Vector2(1.5, .0), new THREE.Vector2(1.53, .04));
    this.lid = new THREE.Group(); const dome = new THREE.Mesh(new THREE.LatheGeometry(pts, 72), silver.clone()); dome.material.side = THREE.DoubleSide; dome.castShadow = true; const knob = new THREE.Mesh(new THREE.SphereGeometry(.12, 24, 16), new THREE.MeshStandardMaterial({ color: '#d8a94e', metalness: 1, roughness: .16, envMapIntensity: 1.5 })); knob.position.y = 1.54; const neck = new THREE.Mesh(new THREE.CylinderGeometry(.045, .09, .12, 20), knob.material); neck.position.y = 1.42; this.lid.add(dome, knob, neck); this.g.add(this.lid);
    this.steam = []; for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.4), vapour()); p.position.set((i - 1) * .32, 1.55, .1 * i - .1); p.renderOrder = 5; p.userData.o = i * 7.3; this.g.add(p); this.steam.push(p); }
    this.fire = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.5), vapour()); this.fire.material.uniforms.mode.value = 1; this.fire.material.blending = THREE.AdditiveBlending; this.fire.position.set(0, 1.0, .2); this.fire.renderOrder = 6; this.g.add(this.fire);
    this.t = 0; this.fx = {}; this.open = 0; this.yaw = 0; this.drag = 0;
  }
  clear() { for (const m of [...this.dish.children]) { this.dish.remove(m); m.geometry.dispose(); } }
  set(path) {
    this.clear(); const F = buildDish(path), a = new THREE.Mesh(F.solid.geometry(), this.dishMat); a.castShadow = a.receiveShadow = true; this.dish.add(a); if (F.glass) { const b = new THREE.Mesh(F.glass.geometry(), this.mats.glass); b.renderOrder = 3; this.dish.add(b); }
    this.fx = F.fx; this.top = Math.min(1.2, F.bounds.max[1]); this.open = 0; this.lift = 0; this.yaw = -.35; this.t0 = this.t; return F.name;
  }
  update(dt, reveal) { // reveal: 0 covered .. 1 open
    this.t += dt; const e = reveal < 1 ? 1 - Math.pow(1 - reveal, 3) : 1; this.lid.position.set(e * e * 1.6, e * 4.4, -e * .6); this.lid.rotation.z = -e * .5; this.lid.visible = reveal < .98; this.lid.scale.setScalar(1);
    this.yaw += dt * .16 + this.drag; this.drag *= Math.pow(.02, dt); this.dish.rotation.y = this.yaw;
    const f = this.fx, burst = Math.max(0, 1 - (this.t - (this.tOpen ?? this.t)) / 4); if (reveal > .1 && this.tOpen === undefined) this.tOpen = this.t; if (reveal === 0) this.tOpen = undefined;
    const st = f.steam || 0, sm = f.smoke || 0, co = f.cold || 0, amt = reveal * Math.min(.9, (st * .34 + sm * .55 + co * .18) * (1 + 1.4 * burst) + .1 * burst);
    this.steam.forEach((p, i) => { const u = p.material.uniforms; u.t.value = this.t + p.userData.o; u.a.value = amt; u.col.value.set(sm > st ? '#dcd6de' : co > st ? '#e4f2ff' : '#ffffff'); p.position.y = (this.top || .6) * .75 + 1.05 - (co > st ? .35 : 0); p.visible = amt > .01; });
    this.fire.visible = !!f.flame && reveal > .2; if (this.fire.visible) { this.fire.material.uniforms.t.value = this.t; this.fire.material.uniforms.a.value = Math.min(1, reveal) * .85; this.fire.position.y = (this.top || .5) * .6 + .62; }
  }
}

// Small pictures of dishes and foods, drawn in a corner of the main canvas and copied out.
export class Thumbs {
  constructor(renderer, env, dishMat, foodMat, glassMat) {
    this.r = renderer; this.s = new THREE.Scene(); this.s.environment = env; this.s.environmentIntensity = .6; const L = new THREE.DirectionalLight('#fff1dc', 2.5); L.position.set(-2.5, 4, 2.6); this.s.add(L, new THREE.HemisphereLight('#fffaf0', '#a89878', .55)); this.cam = new THREE.PerspectiveCamera(26, 1, .1, 40); this.dm = dishMat; this.fm = foodMat; this.gm = glassMat; this.cache = new Map();
  }
  shot(key, make, kind, px = 200) {
    const hit = this.cache.get(key); if (hit) return hit; const F = make(), g = new THREE.Group(); g.add(new THREE.Mesh(F.solid.geometry(), kind === 'dish' ? this.dm : this.fm)); if (F.glass && F.glass.count) { const q = new THREE.Mesh(F.glass.geometry(), this.gm); q.renderOrder = 2; g.add(q); }
    this.s.add(g); const bb = F.solid.bounds(); if (kind === 'dish') { const h = bb.max[1]; g.rotation.y = -.35; this.cam.position.set(0, 3.5, 5.1).multiplyScalar(h > 1.1 ? 1.12 : 1); this.cam.position.y += h * .2; this.cam.lookAt(0, h * .42, 0); } else { g.rotation.y = -.2; this.cam.position.set(0, 1.35, 3.5); this.cam.lookAt(0, Math.min(.6, bb.max[1] * .5), 0); }
    const r = this.r, pr = r.getPixelRatio(), sz = r.getSize(new THREE.Vector2()), P = Math.min(px, Math.floor(sz.x * pr), Math.floor(sz.y * pr)), q = P / pr; r.setRenderTarget(null); r.setViewport(0, 0, q, q); r.setScissor(0, 0, q, q); r.setScissorTest(true); r.setClearColor(0, 0); r.clear(); const sh = r.shadowMap.enabled; r.render(this.s, this.cam); const c = document.createElement('canvas'); c.width = c.height = P; c.getContext('2d').drawImage(r.domElement, 0, r.domElement.height - P, P, P, 0, 0, P, P); r.setScissorTest(false); r.setViewport(0, 0, sz.x, sz.y);
    this.s.remove(g); g.children.forEach(m => m.geometry.dispose()); this.cache.set(key, c); if (this.cache.size > 240) this.cache.delete(this.cache.keys().next().value); return c;
  }
  dish(path, id, px) { return this.shot('d' + id, () => buildDish(path), 'dish', px); }
  food(pick, k, px) { const f = describe(pick, k); return this.shot(`f${pick.b}|${f.v}|${f.cond}|${f.cut}`, () => buildFood(f.food, f.v, f.cond, f.cut), 'food', px); }
}
