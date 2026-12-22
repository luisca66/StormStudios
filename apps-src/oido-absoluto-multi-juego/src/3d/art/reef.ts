// reef.ts — El Océano: arena con ondas, praderas marinas, superficie vista desde abajo,
// columnas de luz suaves, cardúmenes y plancton.

import * as THREE from "three";
import { ATMO, ATMO_GLSL, noiseTextures } from "./atmosphere";
import { grassField, motes } from "./fields";
import { makeRng } from "./flora";

const floorGlsl = (arena: number) => /* glsl */`
float floorY(vec2 p) {
  float d = pow(pow(abs(p.x), 6.0) + pow(abs(p.y), 6.0), 1.0 / 6.0);
  float t = clamp((d - ${(arena / 2 - 25).toFixed(1)}) / 35.0, 0.0, 1.0);
  float dunes = sin(p.x * 0.045) * cos(p.y * 0.038) * 0.6 + sin((p.x + p.y) * 0.021) * 0.4;
  return -50.05 + t * t * (3.0 - 2.0 * t) * 42.0 + dunes * (1.0 - t * 0.5);
}`;

function sandMaterial(): THREE.MeshStandardMaterial {
  const { noise, normals } = noiseTextures();
  const material = new THREE.MeshStandardMaterial({ roughness: 0.95 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uNoise: { value: noise }, uNormals: { value: normals } });
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform sampler2D uNoise; uniform sampler2D uNormals; vec2 gBump;")
      .replace("#include <map_fragment>", `
        vec3 wp = vFogRel + cameraPosition; float dist = length(vFogRel);
        vec4 macro = texture2D(uNoise, wp.xz * 0.006), fine = texture2D(uNoise, wp.xz * 0.3);
        vec2 rp = wp.xz + (vec2(macro.r, texture2D(uNoise, wp.xz * 0.011 + 0.4).r) - 0.5) * 16.0;
        float phase = dot(rp, vec2(0.86, 0.5)) * 2.6, fade = 1.0 - smoothstep(24.0, 75.0, dist);
        float ripple = sin(phase + sin(phase * 0.31) * 1.4);
        vec3 col = mix(vec3(0.72, 0.55, 0.34), vec3(0.92, 0.78, 0.55), macro.r * 0.7 + fine.g * 0.3);
        col *= (0.84 + 0.24 * fine.g) * (1.0 + ripple * 0.1 * fade);
        col = mix(col, vec3(0.34, 0.33, 0.22), smoothstep(0.56, 0.8, macro.a * 0.5 + macro.r * 0.5) * 0.65);
        float steep = 1.0 - normalize(cross(dFdx(vFogRel), dFdy(vFogRel))).y;
        col = mix(col, vec3(0.2, 0.24, 0.23) * (0.6 + 0.8 * fine.b), smoothstep(0.12, 0.34, steep + (macro.g - 0.5) * 0.2));
        gBump = vec2(0.86, 0.5) * cos(phase + sin(phase * 0.31) * 1.4) * 0.3 * fade + (texture2D(uNormals, wp.xz * 0.3).xy * 2.0 - 1.0) * 0.4 * fade;
        diffuseColor.rgb = col;`)
      .replace("#include <normal_fragment_maps>", `
        vec3 wn = inverseTransformDirection(normal, viewMatrix);
        normal = normalize((viewMatrix * vec4(normalize(wn + vec3(gBump.x, 0.0, gBump.y)), 0.0)).xyz);`);
  };
  material.customProgramCacheKey = () => "reef-sand";
  return material;
}

/** La superficie desde abajo: ventana de Snell con el cielo dentro y el agua reflejada fuera. */
function waterCeiling(): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200).rotateX(Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { ...ATMO, uNormals: { value: noiseTextures().normals } },
    vertexShader: "varying vec3 vRel; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vRel = w.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: /* glsl */`
      ${ATMO_GLSL}
      uniform sampler2D uNormals; varying vec3 vRel;
      void main() {
        vec3 dir = normalize(vRel); vec2 p = vRel.xz + cameraPosition.xz; float t = uAtmoMisc.z, d = length(vRel);
        vec2 n = texture2D(uNormals, p * 0.013 + vec2(t * 0.012, t * 0.007)).xy + texture2D(uNormals, p * 0.031 - vec2(t * 0.017, -t * 0.011)).xy
               + texture2D(uNormals, p * 0.085 + vec2(-t * 0.03, t * 0.026)).xy - 1.5;
        vec3 nor = normalize(vec3(n.x * 0.85, -1.0, n.y * 0.85));
        float c = abs(dot(dir, nor));
        float window = smoothstep(0.6, 0.74, c);
        vec3 r = refract(dir, nor, 1.33);
        float s = max(dot(normalize(r + vec3(0.0, 1e-3, 0.0)), uAtmoSun), 0.0);
        vec3 sky = vec3(0.42, 0.78, 0.98) * 1.25 + uAtmoSunColor * (pow(s, 40.0) * 0.7 + pow(s, 420.0) * 6.0);
        vec3 inside = waterScatter(reflect(dir, nor), uWater.y - 8.0) * 1.15;
        vec3 col = mix(inside, sky, window) + vec3(0.8, 1.0, 0.95) * pow(max(1.0 - abs(c - 0.67) * 7.0, 0.0), 3.0) * 0.35;
        gl_FragColor = vec4(atmoApply(col * 0.8, vRel), 1.0 - smoothstep(330.0, 560.0, d));
      }`,
  }));
  mesh.renderOrder = -5;
  mesh.frustumCulled = false;
  return mesh;
}

/** Columnas de luz: láminas que giran hacia la cámara, con bordes que se deshacen. */
function lightShafts(count: number): THREE.InstancedMesh {
  const g = new THREE.PlaneGeometry(1, 1);
  const seeds = new Float32Array(count * 4), rng = makeRng(66);
  for (let i = 0; i < count; i++) seeds.set([rng(), rng(), rng(), rng()], i * 4);
  g.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seeds, 4));
  const mesh = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { ...ATMO },
    vertexShader: /* glsl */`
      attribute vec4 aSeed; uniform vec3 uAtmoSun; uniform vec4 uAtmoMisc; varying vec2 vUv; varying float vA;
      void main() {
        vUv = uv; float t = uAtmoMisc.z;
        vec2 at = aSeed.xy * 240.0; at += floor((cameraPosition.xz - at) / 240.0 + 0.5) * 240.0;
        vec3 top = vec3(at.x, 21.0, at.y), along = -normalize(uAtmoSun + vec3(0.12 * sin(t * 0.07 + aSeed.z * 9.0), 0.0, 0.12 * cos(t * 0.05 + aSeed.w * 9.0)));
        float len = 62.0 + 30.0 * aSeed.w, w = 3.0 + 9.0 * aSeed.z * aSeed.z;
        vec3 p = top + along * len * (0.5 - position.y);
        vec3 side = normalize(cross(along, cameraPosition - p));
        p += side * position.x * w * (1.0 + (0.5 - position.y) * 0.8);
        float d = distance(cameraPosition.xz, at);
        vA = (0.35 + 0.65 * pow(0.5 + 0.5 * sin(t * (0.25 + 0.3 * aSeed.z) + aSeed.w * 40.0), 2.0)) * smoothstep(6.0, 26.0, d) * (1.0 - smoothstep(70.0, 118.0, d));
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: "varying vec2 vUv; varying float vA; void main() { float x = 1.0 - abs(vUv.x - 0.5) * 2.0; gl_FragColor = vec4(vec3(0.62, 1.0, 0.94) * x * x * (3.0 - 2.0 * x) * pow(vUv.y, 1.4) * smoothstep(1.0, 0.93, vUv.y) * vA * 0.17, 1.0); }",
  }), count);
  const identity = new THREE.Matrix4();
  for (let i = 0; i < count; i++) mesh.setMatrixAt(i, identity);
  mesh.frustumCulled = false;
  mesh.renderOrder = 3;
  return mesh;
}

/** Pez de cardumen: cuerpo aplanado con cola y aletas, unos 90 triángulos. +Z es el frente. */
function minnow(): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(0.5, 10, 7).toNonIndexed(), p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i), taper = 1 - Math.pow(Math.max(0, -z * 2), 2) * 0.72;
    p.setXYZ(i, p.getX(i) * 0.3 * taper, p.getY(i) * 0.72 * taper, z);
  }
  const fins = [0, 0, -0.42, 0, 0.32, -0.78, 0, 0, -0.62, 0, 0, -0.42, 0, 0, -0.62, 0, -0.32, -0.78, 0, 0.3, 0.12, 0, 0.5, -0.16, 0, 0.24, -0.24];
  const all = new Float32Array(p.array.length + fins.length);
  all.set(p.array); all.set(fins, p.array.length);
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.BufferAttribute(all, 3));
  out.computeVertexNormals();
  const fp = p.count;
  const nrm = out.getAttribute("normal");
  const smooth = g.getAttribute("normal");
  for (let i = 0; i < fp; i++) nrm.setXYZ(i, smooth.getX(i), smooth.getY(i), smooth.getZ(i));
  return out;
}

export interface Schools { mesh: THREE.InstancedMesh; update(time: number): void }

const SCHOOLS = [
  { n: 60, color: "#ffc531", band: "#fff4d8", size: 0.62, r: 62, y: -34, speed: 0.052, spread: 5 },
  { n: 90, color: "#7fdcff", band: "#e9fbff", size: 0.4, r: 38, y: -16, speed: -0.075, spread: 6 },
  { n: 40, color: "#ff7a4d", band: "#ffffff", size: 0.7, r: 96, y: -40, speed: 0.045, spread: 4 },
  { n: 70, color: "#b48cff", band: "#ffe16b", size: 0.5, r: 82, y: -24, speed: -0.05, spread: 6 },
  { n: 50, color: "#ff5f8f", band: "#ffd0dc", size: 0.5, r: 54, y: -42, speed: 0.06, spread: 4 },
];

export function fishSchools(density: number): Schools {
  const fish: { s: number; dx: number; dy: number; dz: number; h: number }[] = [], rng = makeRng(91);
  SCHOOLS.forEach((school, s) => {
    for (let i = 0; i < Math.round(school.n * Math.min(1, density)); i++) {
      const a = rng() * 6.283, r = Math.sqrt(rng()) * school.spread;
      fish.push({ s, dx: Math.cos(a) * r, dy: (rng() - 0.5) * school.spread * 0.75, dz: Math.sin(a) * r * 1.7, h: rng() });
    }
  });
  const geometry = minnow(), phase = new Float32Array(fish.length), band = new Float32Array(fish.length * 3), c = new THREE.Color();
  fish.forEach((f, i) => { phase[i] = f.h; c.set(SCHOOLS[f.s].band).toArray(band, i * 3); });
  geometry.setAttribute("aPhase", new THREE.InstancedBufferAttribute(phase, 1));
  geometry.setAttribute("aBand", new THREE.InstancedBufferAttribute(band, 3));
  const material = new THREE.MeshStandardMaterial({ roughness: 0.32, metalness: 0.15, side: THREE.DoubleSide });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aPhase; attribute vec3 aBand; varying vec3 vBand; varying vec3 vLocal; uniform vec4 uAtmoMisc;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        vBand = aBand; vLocal = position;
        transformed.x += sin(uAtmoMisc.z * (9.0 + 4.0 * aPhase) + aPhase * 40.0 + position.z * 4.0) * 0.13 * smoothstep(0.35, -0.8, position.z);`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vBand; varying vec3 vLocal;")
      .replace("#include <color_fragment>", `#include <color_fragment>
        diffuseColor.rgb = mix(diffuseColor.rgb, vBand, smoothstep(0.1, 0.07, abs(vLocal.z - 0.13)) + smoothstep(0.07, 0.05, abs(vLocal.z + 0.2)) * 0.8);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), smoothstep(-0.05, -0.3, vLocal.y) * 0.5) * (0.75 + 0.4 * smoothstep(0.3, -0.1, vLocal.y));
        float eye = distance(vLocal.zy, vec2(0.33, 0.06));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.95), smoothstep(0.075, 0.06, eye)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.01), smoothstep(0.05, 0.035, eye));`);
  };
  const mesh = new THREE.InstancedMesh(geometry, material, fish.length);
  fish.forEach((f, i) => mesh.setColorAt(i, c.set(SCHOOLS[f.s].color).offsetHSL(0, 0, (f.h - 0.5) * 0.08)));
  mesh.frustumCulled = false;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, "YXZ"), p = new THREE.Vector3(), s = new THREE.Vector3();
  return {
    mesh,
    update(time) {
      for (let i = 0; i < fish.length; i++) {
        const f = fish[i], k = SCHOOLS[f.s], a = time * k.speed + f.s * 2.1 + (f.dz / k.r) * Math.sign(k.speed);
        const r = k.r + f.dx + Math.sin(a * 3 + f.s) * 7;
        const y = k.y + f.dy + Math.sin(a * 2 + f.s * 1.7) * 4 + Math.sin(time * 0.8 + f.h * 30) * 0.25;
        p.set(Math.cos(a) * r, y, Math.sin(a) * r);
        e.set(-Math.cos(a * 2 + f.s * 1.7) * 0.12, -a + (k.speed > 0 ? 0 : Math.PI) + Math.sin(time * 1.1 + f.h * 20) * 0.12, 0);
        s.setScalar(k.size * (0.8 + f.h * 0.5));
        mesh.setMatrixAt(i, m.compose(p, q.setFromEuler(e), s));
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

export function buildReef(arena: number, height: (x: number, z: number) => number, density: number): { group: THREE.Group; schools: Schools } {
  const group = new THREE.Group(), size = arena + 320;
  const floor = new THREE.PlaneGeometry(size, size, 190, 190).rotateX(-Math.PI / 2), p = floor.getAttribute("position");
  for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i)));
  floor.computeVertexNormals();
  const sand = new THREE.Mesh(floor, sandMaterial());
  sand.receiveShadow = true;
  group.add(sand, waterCeiling(), lightShafts(Math.round(46 * Math.min(1.2, density))));
  const shape = `${floorGlsl(arena)}
    float grow(vec2 p) { return smoothstep(0.5, 0.68, texture2D(uNoise, p * 0.0085 + 0.21).r) * smoothstep(47.0, 54.0, length(p)) * step(max(abs(p.x), abs(p.y)), ${(arena / 2).toFixed(1)}); }`;
  group.add(grassField({ count: Math.round(34000 * density), size: 130, height: 2.1, root: "#0f4a3a", tip: "#4fae5c", dry: "#b7c45a", shape, sway: 0.75 }));
  group.add(motes({ count: Math.round(1300 * density), size: 44, colors: ["#d8fff4", "#ffffff", "#aef0e4"], scale: 0.05, opacity: 0.6, drift: [0.12, 0.05, 0.08], wander: 0.7 }));
  group.add(motes({ count: 260, size: 70, colors: ["#e6ffff"], scale: 0.3, opacity: 0.5, drift: [0, 2.4, 0], wander: 0.3, ring: true, additive: false }));
  const schools = fishSchools(density);
  group.add(schools.mesh);
  return { group, schools };
}
