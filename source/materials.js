// Light, glaze and surface shaders.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const NOISE = `
float hk_h(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float hk_n(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
 return mix(mix(mix(hk_h(i),hk_h(i+vec3(1,0,0)),f.x),mix(hk_h(i+vec3(0,1,0)),hk_h(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(hk_h(i+vec3(0,0,1)),hk_h(i+vec3(1,0,1)),f.x),mix(hk_h(i+vec3(0,1,1)),hk_h(i+vec3(1,1,1)),f.x),f.y),f.z); }
`;
export { NOISE };

// One material for all food: roughness, glow-through and bump travel with the vertices.
export function foodMaterial(shade = .5) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: 0, envMapIntensity: .85 });
  m.onBeforeCompile = s => {
    s.uniforms.uShade = { value: shade };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 surf; varying vec3 vSurf; varying vec3 vObj;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSurf = surf; vObj = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSurf; varying vec3 vObj; uniform mat3 normalMatrix; uniform float uShade;' + NOISE)
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(uShade, 1., smoothstep(-.02, .3, vObj.y));')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vSurf.x, .045, 1.);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 q = vObj * 34.; float e = .35; float n0 = hk_n(q);
          vec3 gr = vec3(hk_n(q+vec3(e,0,0)), hk_n(q+vec3(0,e,0)), hk_n(q+vec3(0,0,e))) - n0;
          gr = normalMatrix * gr; normal = normalize(normal - vSurf.z * .85 * (gr - dot(gr, normal) * normal)); }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        { float fr = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 2.);
          reflectedLight.indirectDiffuse += diffuseColor.rgb * vSurf.y * (.1 + .5 * fr) * .55; }`);
  };
  return m;
}
export function glassMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: '#dff0e8', roughness: .05, metalness: 0, transparent: true, opacity: 1, envMapIntensity: 1.5, depthWrite: false, side: THREE.DoubleSide });
  m.onBeforeCompile = s => { // clear in the middle, dense and darker at the rim, like real glass
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float fz = pow(1. - abs(dot(normal, normalize(vViewPosition))), 2.2); float hi = dot(reflectedLight.directSpecular + reflectedLight.indirectSpecular, vec3(.4));
      outgoingLight = mix(outgoingLight, outgoingLight * vec3(.5, .66, .6), fz * .75); diffuseColor.a = clamp(.09 + .78 * fz + hi * 1.1, 0., .95);
      #include <opaque_fragment>`); };
  return m;
}

// A bright hotel kitchen for things to reflect: tall windows, a warm floor, ceiling lamps.
export function kitchenEnvironment(renderer) {
  const sc = new THREE.Scene();
  const box = new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({ color: '#4e5a52', side: THREE.BackSide })); box.position.y = 3; sc.add(box);
  const add = (w, h, x, y, z, ry, rx, col, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); sc.add(m); };
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) add(2.1, 3.1, -9.6, 3 + j * 3.4, 6 - i * 2.6, Math.PI / 2, 0, '#f4f8ff', 9);
  for (let i = 0; i < 2; i++) add(1.9, 4.4, -4 + i * 2.4, 5, 9.7, Math.PI, 0, '#fff0d8', 6);
  add(5, 1.2, 4, 8.6, 1, 0, Math.PI / 2, '#ffdca8', 12); add(20, 20, 0, -2.9, 0, 0, Math.PI / 2, '#8a7a5c', .8); add(6, 5, 9.7, 3, 0, -Math.PI / 2, 0, '#c89868', 1.1);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(sc, .025, .1, 60); p.dispose();
  return t.texture;
}
export { THREE, RoundedBoxGeometry };
